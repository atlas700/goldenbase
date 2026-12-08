import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import GlobalError from "./global-error";

const mocks = vi.hoisted(() => ({ client: false }));
vi.mock("react", async (original) => ({
  ...await original<typeof import("react")>(),
  useSyncExternalStore: (_subscribe: unknown, getSnapshot: () => boolean, getServerSnapshot: () => boolean) =>
    mocks.client ? getSnapshot() : getServerSnapshot(),
}));

afterEach(() => { mocks.client = false; vi.unstubAllGlobals(); });

describe("root layout failure recovery", () => {
  it("uses saved Pashto wording and direction without the root providers", () => {
    mocks.client = true;
    vi.stubGlobal("document", { cookie: "other=1; generaltranslation.locale=ps-AF" });
    const html = renderToStaticMarkup(<GlobalError retry={() => {}} />);
    expect(html).toContain('lang="ps-AF"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("بیا هڅه وکړئ");
  });

  it("works without auth or translation providers and never renders a thrown message", () => {
    const html = renderToStaticMarkup(<GlobalError retry={() => {}} error={Object.assign(new Error("private-token"), { digest: "123456789" })} />);
    for (const text of ["<html", "<body", "GoldenBase", "Try again", "123456789", 'role="alert"']) expect(html).toContain(text);
    expect(html).not.toContain("private-token");
  });
  it("connects recovery to Next's retry callback", () => {
    const retry = vi.fn();
    const view = GlobalError({ retry, error: null });
    view.props.children.props.children.props.children[3].props.onClick();
    expect(retry).toHaveBeenCalledOnce();
  });
});
