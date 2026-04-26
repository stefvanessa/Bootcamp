import { ErrorMessages, goForPoolInstance } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";

describe("GoForPool -> getNextGoFor()", () => {
  let goFor1: GoFor;
  let goFor2: GoFor;
  let goFor3: GoFor;
  let goFor4: GoFor;
  let goFor5: GoFor;
  beforeEach(() => {
    goForPoolInstance.setGoFor([]);
    goFor1 = new GoFor();
    goFor2 = new GoFor();
    goFor3 = new GoFor();
    goFor4 = new GoFor();
    goFor5 = new GoFor();
    goForPoolInstance.addGoFor(goFor1);
    goForPoolInstance.addGoFor(goFor2);
  })
  it("should return the first goFor from the goFoPool, that has the status IDLE ", () => {
    goForPoolInstance.addGoFor(goFor3);
    goForPoolInstance.addGoFor(goFor4);
    goForPoolInstance.addGoFor(goFor5);
    const result = goForPoolInstance.getNextGoFor();
    expect(result).toBe(goFor1);

  })

  it("should change the state of the to be used GoFor to ACTIVE", () => {
    goForPoolInstance.addGoFor(goFor3);
    goForPoolInstance.addGoFor(goFor4);
    goForPoolInstance.addGoFor(goFor5);
    const result = goForPoolInstance.getNextGoFor();
    expect(result).toBe(goFor1);
    expect(goFor1.getStatus()).toBe(GoForState.ACTIVE);
  })

  it("should return noAvailableGoFors, if none of the goFors are available, when the pool is empty", () => {
    goForPoolInstance.setGoFor([]);
    expect(() => goForPoolInstance.getNextGoFor()).toThrow(ErrorMessages.noAvailableGoFors);
  })

  it("should remove the to be used goFor from  the pool", () => {
    goForPoolInstance.addGoFor(goFor3);
    goForPoolInstance.addGoFor(goFor4);
    goForPoolInstance.addGoFor(goFor5);

    goForPoolInstance.getNextGoFor();
    expect(goForPoolInstance.getGoFors().includes(goFor1)).toEqual(false);

    goForPoolInstance.getNextGoFor();
    expect(goForPoolInstance.getGoFors().includes(goFor2)).toEqual(false);

    goForPoolInstance.getNextGoFor();
    expect(goForPoolInstance.getGoFors().includes(goFor3)).toEqual(false);

    goForPoolInstance.getNextGoFor();
    expect(goForPoolInstance.getGoFors().includes(goFor4)).toEqual(false);

    goForPoolInstance.getNextGoFor();
    expect(goForPoolInstance.getGoFors().includes(goFor5)).toEqual(false);

  })

})