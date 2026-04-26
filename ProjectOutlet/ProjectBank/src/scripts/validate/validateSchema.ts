import { z } from 'zod';
import { consoleLogGreen, consoleLogRed } from '../../const';
import { ProjectConfigSchema } from './configSchema';

export const validateProjectSchema = (projectSchema: unknown) => {
    try {
        ProjectConfigSchema.parse(projectSchema);
        console.log(consoleLogGreen, "Project config validation passed.");

        return true;
    } catch (error) {
        if (error instanceof z.ZodError) {
            for (const issue of error.issues) {
                console.log(consoleLogRed, "Project schema validation failed: " + issue.message + ".");

                return false;
            }
        } else {
            console.log(consoleLogRed, "Unexpected error on project schema validation: " + (error as Error).message + ".");

            return false;
        }
    }
}