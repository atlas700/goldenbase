import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("gt-next", () => ({ T: ({ children }: { children: React.ReactNode }) => children }));
import { ConfirmSubmit } from "./confirm-submit";

describe("deactivation confirmation", () => {
  it("renders a closed dialog trigger and keeps the original named submitter inert", () => {
    const markup = renderToStaticMarkup(<ConfirmSubmit confirmation="Deactivate Wheat?" name="operation" value="deactivate-product" formNoValidate>Deactivate product</ConfirmSubmit>);
    const [trigger, submitter] = markup.match(/<button[^>]*>/g) ?? [];
    for (const attribute of ['type="button"', 'aria-haspopup="dialog"', 'aria-expanded="false"']) {
      expect(trigger).toContain(attribute);
    }
    for (const attribute of ['hidden=""', 'type="submit"', 'name="operation"', 'value="deactivate-product"', 'formNoValidate=""']) {
      expect(submitter).toContain(attribute);
    }
    expect(markup).not.toContain('role="alertdialog"');
  });
});
