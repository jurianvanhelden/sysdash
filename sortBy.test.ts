
import { describe, expect, it } from "vitest";
import { sortBy } from "./lib/systemLogic";

describe("Generic sortBy", () => {
  const data = [
    { name: "Server B", value: 80 },
    { name: "Server A", value: 40 },
    { name: "Server C", value: 60 },
  ];

  it("sorts names alphabetically", () => {
    const result = sortBy(data, "name");

    expect(result.map((item) => item.name)).toEqual([
      "Server A",
      "Server B",
      "Server C",
    ]);
  });

  it("sorts numbers descending", () => {
    const result = sortBy(data, "value", "desc");

    expect(result.map((item) => item.value)).toEqual([
      80, 60, 40,
    ]);
  });

  it("does not change the original array", () => {
    const original = [...data];

    sortBy(data, "value");

    expect(data).toEqual(original);
  });

  it("also works with another data type", () => {
    const people = [
      { id: 3, age: 45 },
      { id: 1, age: 22 },
      { id: 2, age: 31 },
    ];

    const result = sortBy(people, "age");

    expect(result.map((person) => person.age)).toEqual([
      22, 31, 45,
    ]);
  });
});
