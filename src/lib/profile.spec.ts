import { describe, expect, test } from "bun:test";
import type { ProfileFormValues } from "./profile";
import {
  completenessSentence,
  profileCompleteness,
  RPPS_DIGITS,
  RPPS_ERROR_MESSAGE,
  RPPS_PATTERN,
  RPPS_PATTERN_SOURCE,
  validateProfileForm,
} from "./profile";

const valid = {
  specialty: "GENERALIST",
  profileType: "REPLACEMENT",
  rppsNumber: "12345678901",
  city: "",
  cityCodeInsee: "",
  departmentCode: "",
  postalCode: "",
  latitude: "",
  longitude: "",
  isPublic: true,
  phone: "",
  bio: "",
  availabilityStatus: "",
  availableFrom: "",
  radiusKm: "",
  minRetrocession: "",
  clinicalActs: [],
  software: "",
  imagingEquipment: "",
} satisfies ProfileFormValues;

describe("RPPS", () => {
  test("the input's pattern source is the digits rule, not a literal letter", () => {
    // `pattern="d{11}"` matches the letter `d` eleven times: a real number is
    // then rejected by the browser's own validation, before any French message.
    expect(RPPS_PATTERN_SOURCE).toBe(`\\d{${RPPS_DIGITS}}`);
    expect(new RegExp(`^(?:${RPPS_PATTERN_SOURCE})$`).test("12345678901")).toBe(
      true,
    );
    expect(new RegExp(`^(?:${RPPS_PATTERN_SOURCE})$`).test("dddd")).toBe(false);
  });

  test("accepts eleven digits and refuses anything else", () => {
    expect(RPPS_PATTERN.test("12345678901")).toBe(true);
    for (const bad of ["dddd", "1234567890", "123456789012", "123 456 78901"]) {
      expect(RPPS_PATTERN.test(bad), bad).toBe(false);
    }
  });
});

describe("validateProfileForm", () => {
  test("keeps a well-formed number in the payload", () => {
    const result = validateProfileForm(valid);
    expect(result.error).toBeUndefined();
    expect(result.payload?.rppsNumber).toBe("12345678901");
  });

  test("answers a wrong number with the one French sentence", () => {
    expect(validateProfileForm({ ...valid, rppsNumber: "dddd" }).error).toBe(
      RPPS_ERROR_MESSAGE,
    );
  });

  test("leaves the number out when the field is left blank", () => {
    const result = validateProfileForm({ ...valid, rppsNumber: "  " });
    expect(result.error).toBeUndefined();
    expect(result.payload?.rppsNumber).toBeUndefined();
  });
});

describe("profileCompleteness", () => {
  const user = { name: "Jeanne Dupont", image: null, emailVerified: true };
  const profile = { rppsNumber: null, city: "Lyon", verified: false };

  test("counts each filled item once, over all of them", () => {
    const { percent, done, items } = profileCompleteness(user, profile);

    expect(done).toBe(3);
    expect(items).toHaveLength(6);
    expect(percent).toBe(50);
  });

  test("does not count a blank name as filled", () => {
    const { items } = profileCompleteness({ ...user, name: "  " }, profile);
    expect(items.find((item) => item.id === "name")?.done).toBe(false);
  });

  test("reaches 100 only when everything is there", () => {
    const { percent } = profileCompleteness(
      { ...user, image: "https://exemple.fr/a.jpg" },
      { rppsNumber: "12345678901", city: "Lyon", verified: true },
    );
    expect(percent).toBe(100);
  });
});

describe("completenessSentence", () => {
  const item = (missing: string, done: boolean) => ({
    id: missing,
    label: missing,
    missing,
    done,
  });

  test("says nothing once the profile is complete", () => {
    expect(completenessSentence([item("votre photo", true)])).toBeNull();
  });

  test("joins the last two with « et »", () => {
    expect(
      completenessSentence([
        item("votre photo", false),
        item("votre ville", true),
        item("votre numéro RPPS", false),
        item("votre nom", false),
      ]),
    ).toBe("Il manque votre photo, votre numéro RPPS et votre nom.");
  });

  test("names a single gap alone", () => {
    expect(completenessSentence([item("votre photo", false)])).toBe(
      "Il manque votre photo.",
    );
  });
});

describe("validateProfileForm — profile extensions", () => {
  test("carries the extension fields into the payload", () => {
    const result = validateProfileForm({
      ...valid,
      phone: "06 12 34 56 78",
      bio: " Remplaçant omnibatique. ",
      availabilityStatus: "SOON",
      availableFrom: "2026-04-01",
      radiusKm: "50",
      minRetrocession: "35",
      clinicalActs: ["OMNIPRATIQUE", "OMNIPRATIQUE", "IMPLANTOLOGIE"],
      software: "Logosw, Julie, Logosw",
      imagingEquipment: "3Shape Trios",
    });
    expect(result.error).toBeUndefined();
    expect(result.payload?.phone).toBe("06 12 34 56 78");
    expect(result.payload?.bio).toBe("Remplaçant omnibatique.");
    expect(result.payload?.availabilityStatus).toBe("SOON");
    expect(result.payload?.availableFrom).toBe("2026-04-01");
    expect(result.payload?.radiusKm).toBe(50);
    expect(result.payload?.minRetrocession).toBe(35);
    expect(result.payload?.clinicalActs).toEqual([
      "OMNIPRATIQUE",
      "IMPLANTOLOGIE",
    ]);
    expect(result.payload?.software).toEqual(["Logosw", "Julie"]);
    expect(result.payload?.imagingEquipment).toEqual(["3Shape Trios"]);
  });

  test("refuses an unsafe phone number", () => {
    expect(
      validateProfileForm({ ...valid, phone: "abcdef" }).error,
    ).toBeDefined();
    expect(
      validateProfileForm({ ...valid, phone: "12345" }).error,
    ).toBeDefined();
    expect(
      validateProfileForm({ ...valid, phone: "061234567890123456789" }).error,
    ).toBeDefined();
  });

  test("refuses an oversized bio", () => {
    expect(
      validateProfileForm({ ...valid, bio: "a".repeat(601) }).error,
    ).toBeDefined();
  });

  test("refuses out-of-range radius and retrocession", () => {
    expect(
      validateProfileForm({ ...valid, radiusKm: "200" }).error,
    ).toBeDefined();
    expect(
      validateProfileForm({ ...valid, radiusKm: "2" }).error,
    ).toBeDefined();
    expect(
      validateProfileForm({ ...valid, minRetrocession: "150" }).error,
    ).toBeDefined();
  });

  test("refuses an unparseable availability date", () => {
    expect(
      validateProfileForm({ ...valid, availableFrom: "01/04/2026" }).error,
    ).toBeDefined();
    expect(
      validateProfileForm({ ...valid, availableFrom: "2026-13-40" }).error,
    ).toBeDefined();
  });

  test("refuses too many tools", () => {
    expect(
      validateProfileForm({
        ...valid,
        software: Array.from({ length: 11 }, (_, i) => `Soft ${i}`).join(", "),
      }).error,
    ).toBeDefined();
  });

  test("refuses a tool label past its bound", () => {
    expect(
      validateProfileForm({
        ...valid,
        imagingEquipment: "a".repeat(61),
      }).error,
    ).toBeDefined();
  });
});
