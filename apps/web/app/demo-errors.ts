import type { WorkflowLanguage } from "./workflow-language";

const messages: Record<string, [string, string]> = {
  RESOURCE_UNAVAILABLE: [
    "This resource is already reserved for that time. Choose another slot.",
    "Zasób jest już zarezerwowany w tym terminie. Wybierz inny przedział.",
  ],
  INVALID_INTERVAL: [
    "Choose a future time slot that lasts no more than 24 hours.",
    "Wybierz przyszły przedział trwający najwyżej 24 godziny.",
  ],
  STALE_PLAN: [
    "Member records changed. Generate a new import preview.",
    "Dane członków zmieniły się. Utwórz nowy podgląd importu.",
  ],
  CSV_FORMAT: [
    "CSV format not supported. Use the sample header and up to 50 rows without quotation marks.",
    "Nieobsługiwany format CSV. Użyj nagłówka z przykładu, bez cudzysłowów, najwyżej 50 wierszy.",
  ],
  INVALID_SELECTION: [
    "Select only valid rows without conflicts.",
    "Wybierz wyłącznie poprawne wiersze bez konfliktów.",
  ],
  PAYMENT_CONFLICT: [
    "This payment ID already exists with different data. The import was rejected.",
    "Ten identyfikator płatności istnieje z innymi danymi. Cały import został odrzucony.",
  ],
  ALLOCATION_CONFLICT: [
    "The amount or match is no longer valid. Refresh the outstanding payments.",
    "Kwota lub przypisanie nie pasuje. Odśwież otwarte płatności.",
  ],
  FORBIDDEN: [
    "This role cannot perform the action.",
    "Ta rola nie ma uprawnień do tej operacji.",
  ],
  RATE_LIMITED: [
    "Too many requests. Wait a minute and try again.",
    "Zbyt wiele żądań. Odczekaj minutę i spróbuj ponownie.",
  ],
  SESSION_EXPIRED: [
    "The demo session expired. Reload the page and start again.",
    "Sesja demonstracyjna wygasła. Odśwież stronę i uruchom demo ponownie.",
  ],
  DEMO_LIMIT: [
    "This demo workspace has reached its limit.",
    "Osiągnięto limit tej przestrzeni demonstracyjnej.",
  ],
};
export function demoError(
  error: unknown,
  language: WorkflowLanguage,
  fallback: string,
) {
  return (
    messages[error instanceof Error ? error.message : ""]?.[
      language === "en" ? 0 : 1
    ] ?? fallback
  );
}
