import {
  createCampaignCoupon,
  getAllCafesForCron,
  getCafeBySlug,
  getOptedInCustomers,
  hasReceivedCampaign,
  insertMessageLog,
} from "./db";
import { diffInDays, isBirthdayToday, todayISODate } from "./validation";
import { sendWhatsAppOfferTemplate } from "./whatsapp";

export interface OfferRunItem {
  cafe_slug: string;
  customer_name: string;
  phone: string;
  campaign_type: "birthday" | "winback";
  coupon_code: string;
  discount_pct: number;
  status: "sent" | "dry_run" | "failed";
  template_name: string;
  error_message: string | null;
}

export interface OfferRunSummary {
  run_date: string;
  dry_run: boolean;
  cafes_processed: number;
  birthday_sent: number;
  winback_sent: number;
  failed: number;
  skipped_already_sent: number;
  results: OfferRunItem[];
}

export async function runAutomatedOffers(options?: {
  cafeSlug?: string;
  forceDryRun?: boolean;
}): Promise<OfferRunSummary> {
  const today = todayISODate();
  const currentYear = Number(today.slice(0, 4));
  const dryRun = Boolean(
    options?.forceDryRun || (process.env.DRY_RUN ?? "true").toLowerCase() !== "false"
  );

  const cafes = options?.cafeSlug
    ? [await getCafeBySlug(options.cafeSlug, true)].filter((c): c is NonNullable<typeof c> => Boolean(c))
    : await getAllCafesForCron();

  const summary: OfferRunSummary = {
    run_date: today,
    dry_run: dryRun,
    cafes_processed: cafes.length,
    birthday_sent: 0,
    winback_sent: 0,
    failed: 0,
    skipped_already_sent: 0,
    results: [],
  };

  for (const cafe of cafes) {
    const customers = await getOptedInCustomers(cafe.id);

    for (const customer of customers) {
      // ----------------------------------------------------------------------
      // RULE 1: BIRTHDAY OFFER
      // Matches customer dob month/day with today; max once per calendar year.
      // ----------------------------------------------------------------------
      if (isBirthdayToday(customer.dob, today)) {
        const alreadySent = await hasReceivedCampaign(customer.id, "birthday", {
          year: currentYear,
        });
        if (alreadySent) {
          summary.skipped_already_sent += 1;
        } else {
          const coupon = await createCampaignCoupon({
            cafeId: cafe.id,
            cafeSlug: cafe.slug,
            customerId: customer.id,
            offerType: "birthday",
            discountPct: cafe.birthday_discount_pct,
            issuedYear: currentYear,
            issuedForVisitDate: null,
          });

          const sendResult = await sendWhatsAppOfferTemplate({
            toPhone: customer.phone,
            customerName: customer.full_name,
            cafeName: cafe.name,
            discountPct: cafe.birthday_discount_pct,
            couponCode: coupon.code,
            campaignType: "birthday",
            forceDryRun: options?.forceDryRun,
          });

          await insertMessageLog({
            cafe_id: cafe.id,
            customer_id: customer.id,
            coupon_id: coupon.id,
            campaign_type: "birthday",
            template_name: sendResult.templateName,
            phone: customer.phone,
            status: sendResult.status,
            provider_message_id: sendResult.providerMessageId,
            error_message: sendResult.errorMessage,
            payload_preview: sendResult.payloadPreview,
            reference_visit_date: null,
            reference_year: currentYear,
          });

          if (sendResult.status === "failed") {
            summary.failed += 1;
          } else {
            summary.birthday_sent += 1;
          }

          summary.results.push({
            cafe_slug: cafe.slug,
            customer_name: customer.full_name,
            phone: customer.phone,
            campaign_type: "birthday",
            coupon_code: coupon.code,
            discount_pct: cafe.birthday_discount_pct,
            status: sendResult.status,
            template_name: sendResult.templateName,
            error_message: sendResult.errorMessage,
          });
        }
      }

      // ----------------------------------------------------------------------
      // RULE 2: WIN-BACK OFFER (default 30 days since last visit)
      // Matches today - last_visit_date == winback_days; once per visit date.
      // ----------------------------------------------------------------------
      const daysSinceVisit = diffInDays(customer.last_visit_date, today);
      if (daysSinceVisit === cafe.winback_days) {
        const alreadySent = await hasReceivedCampaign(customer.id, "winback", {
          visitDate: customer.last_visit_date,
        });
        if (alreadySent) {
          summary.skipped_already_sent += 1;
        } else {
          const coupon = await createCampaignCoupon({
            cafeId: cafe.id,
            cafeSlug: cafe.slug,
            customerId: customer.id,
            offerType: "winback",
            discountPct: cafe.winback_discount_pct,
            issuedYear: currentYear,
            issuedForVisitDate: customer.last_visit_date,
          });

          const sendResult = await sendWhatsAppOfferTemplate({
            toPhone: customer.phone,
            customerName: customer.full_name,
            cafeName: cafe.name,
            discountPct: cafe.winback_discount_pct,
            couponCode: coupon.code,
            campaignType: "winback",
            forceDryRun: options?.forceDryRun,
          });

          await insertMessageLog({
            cafe_id: cafe.id,
            customer_id: customer.id,
            coupon_id: coupon.id,
            campaign_type: "winback",
            template_name: sendResult.templateName,
            phone: customer.phone,
            status: sendResult.status,
            provider_message_id: sendResult.providerMessageId,
            error_message: sendResult.errorMessage,
            payload_preview: sendResult.payloadPreview,
            reference_visit_date: customer.last_visit_date,
            reference_year: currentYear,
          });

          if (sendResult.status === "failed") {
            summary.failed += 1;
          } else {
            summary.winback_sent += 1;
          }

          summary.results.push({
            cafe_slug: cafe.slug,
            customer_name: customer.full_name,
            phone: customer.phone,
            campaign_type: "winback",
            coupon_code: coupon.code,
            discount_pct: cafe.winback_discount_pct,
            status: sendResult.status,
            template_name: sendResult.templateName,
            error_message: sendResult.errorMessage,
          });
        }
      }
    }
  }

  return summary;
}
