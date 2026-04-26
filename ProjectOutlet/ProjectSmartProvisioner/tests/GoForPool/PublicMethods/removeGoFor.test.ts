import { ErrorMessages, goForPoolInstance, GoForPoolMessages } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";

describe("GoForPool -> removeGoFor()", () => {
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

  it("if the goFor is in the the goForPool, then it will remove it from the pool", () => {
    goForPoolInstance.addGoFor(goFor3);
    goForPoolInstance.addGoFor(goFor4);
    goForPoolInstance.addGoFor(goFor5);
    const result = goForPoolInstance.removeGoFor(goFor1);
    expect(result).toBe(GoForPoolMessages.goForRemoved);
    expect(goForPoolInstance.getGoFors().includes(goFor1)).toEqual(false);

  })

  it("if the goFor is NOT in the the goForPool, then it will throw an error with goForNotFound message", () => {
    goForPoolInstance.addGoFor(goFor3);
    goForPoolInstance.addGoFor(goFor4);
    expect(() => goForPoolInstance.removeGoFor(goFor5)).toThrow(ErrorMessages.goForNotFound);
  })

  it("should respect the min GoFor limit", () => {
    //the minimum number that the goForPool can have is 0
    goForPoolInstance["goFors"].length = 0;
    expect(() => goForPoolInstance.removeGoFor(goFor2)).toThrow(ErrorMessages.minimumLimitReached);
  })//xx
})