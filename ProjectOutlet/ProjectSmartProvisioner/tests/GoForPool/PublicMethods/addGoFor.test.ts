import { goForPoolInstance, ErrorMessages, GoForPoolMessages } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";

describe("GoForPool -> addGoFor()", () => {
  let goFor1: GoFor;
  beforeEach(() => {
    goForPoolInstance.setGoFor([]);
    goFor1 = new GoFor();
  })
  it("should add new GoFor instances to the pool", () => {
    const goFor2 = new GoFor();
    expect(goForPoolInstance.addGoFor(goFor1)).toBe(GoForPoolMessages.goForAdded);
    expect(goForPoolInstance.addGoFor(goFor2)).toBe(GoForPoolMessages.goForAdded);
    expect(goForPoolInstance.getGoFors().includes(goFor1)).toBe(true);
    expect(goForPoolInstance.getGoFors().includes(goFor2)).toBe(true);
  });

  it("should not add a goFor if it is already in the pool", () => {
    // goForPoolInstance.setGoFor([]);
    // const goFor1 = new GoFor();
    goForPoolInstance.addGoFor(goFor1);
    expect(() => goForPoolInstance.addGoFor(goFor1)).toThrow(ErrorMessages.goForAlreadyInThePool);
  });
  it("should not add a goFor if it is not in the IDLE state", () => {
    // goForPoolInstance.setGoFor([]);
    // const goFor = new GoFor();
    goFor1.setStatus(GoForState.ACTIVE);
    expect(() => goForPoolInstance.addGoFor(goFor1)).toThrow(ErrorMessages.goForWrongState);
  });

  it("should respect the max GoFor limit", () => {
    const limit = goForPoolInstance.getMaxGoFor();
    const fakeGoFors = Array(limit).fill({} as GoFor);
    goForPoolInstance.setGoFor(fakeGoFors);
    const goFor = new GoFor();
    expect(() => goForPoolInstance.addGoFor(goFor)).toThrow(ErrorMessages.maximumLimitReached);
    expect(goForPoolInstance.getGoFors().includes(goFor)).toBe(false);
  });
})