import chalk from "chalk";
import { getGoForLogLabel } from "./goForLogLabel";
import { GoFor } from "../GoFor/GoFor";
/**Logger for Storage */
export const logStorage = (msg: string): void => {
  console.log(chalk.bold.hex("#0077FF")(`[Storage] ${msg}`));
};

/**Logger for Dispatch */
export const logDispatch = (msg: string): void => {
  console.log(chalk.bold.hex("#FF8C00")(`[Dispatch] ${msg}`));
};

/**Logger for OrderQueue */
export const logOrderQueue = (msg: string): void => {
  console.log(chalk.bold.magentaBright(`[OrderQueue] ${msg}`));
}

/**Logger for GoFor */
export const logGoFor = (msg: string): void => {
  console.log(chalk.bold.rgb(255, 153, 255)(`[GoFor] ${msg}`));
};
export const logNamedGoFor = (goFor: GoFor, msg: string): void => {
  console.log(chalk.bold.rgb(255, 153, 255)(`[${getGoForLogLabel(goFor)}] ${msg}`));
};

/**Logger for Errors */
export const logError = (msg: string): void => {
  console.log(chalk.bold.rgb(255, 0, 0)(`[Error] ${msg}`));
};
export const logNamedGoForError = (goFor: GoFor, msg: string): void => {
  console.log(chalk.bold.rgb(255, 0, 0)(`[${getGoForLogLabel(goFor)}] ${msg}`));
};

/**Logger for GoForPool */
export const logGoForPool = (msg: string): void => {
  console.log(chalk.bold.cyan(`[GoForPool] ${msg}`));
};

/**Logger for Provider */
export const logProvider = (msg: string): void => {
  console.log(chalk.bold.yellow(`[Provider] ${msg}`));
};

/**Logger for StorageHandler */
export const logStorageHandler = (msg: string): void => {
  console.log(chalk.bold.hex("#FF00FF")(`[StorageHandler] ${msg}`));
};

/**Logger for Main events */
export const logMain = (msg: string): void => {
  console.log(chalk.bold.white(`[System] ${msg}`));
};

/**Logger for Config */
export const logConfig = (msg: string): void => {
  console.log(chalk.bold.hex("#C5C6C7")(`[Config] ${msg}`));
}