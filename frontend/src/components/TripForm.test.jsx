import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import TripForm from "./TripForm.jsx";

function renderForm(onSubmit, draftKey) {
  return render(
    <MemoryRouter>
      <TripForm
        submitLabel="Create trip"
        onSubmit={onSubmit}
        cancelTo="/"
        draftKey={draftKey}
      />
    </MemoryRouter>
  );
}

async function fillForm() {
  await userEvent.type(screen.getByLabelText("Trip name"), "Goa Trip");
  await userEvent.type(screen.getByLabelText("Destination"), "Goa");
  await userEvent.type(screen.getByLabelText("Start date"), "2026-11-10");
  await userEvent.type(screen.getByLabelText("End date"), "2026-11-14");
  await userEvent.type(screen.getByLabelText(/Budget/), "20000");
}

describe("TripForm", () => {
  it("submits the entered values with a numeric budget", async () => {
    const onSubmit = vi.fn().mockResolvedValue();
    renderForm(onSubmit);

    await fillForm();
    await userEvent.click(screen.getByRole("button", { name: "Create trip" }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: "Goa Trip",
      destination: "Goa",
      start_date: "2026-11-10",
      end_date: "2026-11-14",
      budget: 20000,
      description: "",
    });
  });

  it("restores an unfinished trip draft after the form is reloaded", async () => {
    const draftKey = "travelplanner:test-trip-draft";
    sessionStorage.removeItem(draftKey);
    const onSubmit = vi.fn().mockResolvedValue();
    const { unmount } = renderForm(onSubmit, draftKey);

    await fillForm();
    await userEvent.type(screen.getByLabelText("Description"), "Holiday with friends");
    unmount();

    renderForm(onSubmit, draftKey);

    expect(screen.getByLabelText("Trip name")).toHaveValue("Goa Trip");
    expect(screen.getByLabelText("Destination")).toHaveValue("Goa");
    expect(screen.getByLabelText("Start date")).toHaveValue("2026-11-10");
    expect(screen.getByLabelText("End date")).toHaveValue("2026-11-14");
    expect(screen.getByLabelText(/Budget/)).toHaveValue(20000);
    expect(screen.getByLabelText("Description")).toHaveValue("Holiday with friends");

    sessionStorage.removeItem(draftKey);
  });

  it("clears the saved draft after a successful submission", async () => {
    const draftKey = "travelplanner:test-successful-trip-draft";
    sessionStorage.removeItem(draftKey);
    const onSubmit = vi.fn().mockResolvedValue();
    renderForm(onSubmit, draftKey);

    await fillForm();
    expect(sessionStorage.getItem(draftKey)).not.toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Create trip" }));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(sessionStorage.getItem(draftKey)).toBeNull();
  });

  it("shows the error returned by the server and keeps the draft", async () => {
    const draftKey = "travelplanner:test-failed-trip-draft";
    sessionStorage.removeItem(draftKey);
    const onSubmit = vi.fn().mockRejectedValue(new Error("End date cannot be before start date"));
    renderForm(onSubmit, draftKey);

    await fillForm();
    await userEvent.click(screen.getByRole("button", { name: "Create trip" }));

    expect(await screen.findByText("End date cannot be before start date")).toBeInTheDocument();
    expect(sessionStorage.getItem(draftKey)).not.toBeNull();

    sessionStorage.removeItem(draftKey);
  });
});
