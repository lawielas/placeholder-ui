import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PhoneInput } from "./component";

const setup = (country: string) => {
  const onChange = vi.fn();
  render(<PhoneInput label="Phone" country={country} onChange={onChange} name="phone" />);
  const field = screen.getByRole("textbox", { name: "Phone" });
  const type = (value: string) => fireEvent.change(field, { target: { value } });
  return { onChange, field, type };
};

describe("PhoneInput", () => {
  it("groups digits only after leaving the field", () => {
    const { field, type, onChange } = setup("NO");
    type("22334455");
    expect(field).toHaveValue("22334455");
    fireEvent.blur(field);
    expect(field).toHaveValue("22 33 44 55");
    expect(onChange).toHaveBeenLastCalledWith({ country: "NO", national: "22334455", phone: "+4722334455" });
  });

  it("takes the country from a pasted number", () => {
    const { field, type, onChange } = setup("NO");
    type("+44 20 7946 0000");
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("GB");
    expect(field).toHaveValue("2079 460 000");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ phone: "+442079460000" }));
  });

  it("keeps Canada when a pasted +1 number could be either", () => {
    const { type } = setup("CA");
    type("+1 416 555 0123");
    expect(screen.getByRole("combobox")).toHaveValue("CA");
  });

  it("drops the leading 0 people write at home", () => {
    const { field, type } = setup("DE");
    type("0301234567");
    fireEvent.blur(field);
    expect(field).toHaveValue("0301 2345 67");
    expect(document.querySelector("[name=phone]")).toHaveValue("+49301234567");
  });

  it("explains a wrong length once you leave, and stays quiet when empty", () => {
    const { field, type } = setup("NO");
    fireEvent.blur(field);
    expect(field).not.toBeInvalid();
    type("123");
    fireEvent.blur(field);
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription("That's too short for Norway.");
  });
});
