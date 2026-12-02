import { InquiryButton } from "@/components/inquiry";

/** The call to action: beside the Google panel while there are no reviews, a row under the reviews otherwise. */
export function ReviewsCta({ row = false }: { row?: boolean }) {
  return (
    <div
      className={`sa-pnl in-cta ${row ? "mt-14 flex-row flex-wrap items-center justify-between gap-x-12 gap-y-6 p-10" : ""}`}
    >
      <div className={row ? "in-cta__t" : "contents"}>
        <h2 className="type-h2">Готови ли сте за своя автомобил?</h2>
        <p className="sa-p">
          Присъединете се към доволните клиенти на SelectAuto. Кажете ни марка, модел и бюджет — ще подберем подходящ
          автомобил и ще поемем целия внос.
        </p>
      </div>
      <InquiryButton variant="pri" size="xl">
        Направете запитване
      </InquiryButton>
    </div>
  );
}
