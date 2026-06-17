import { projectSchema, type Project } from './schema';
import { err, ok, type AppResult } from '../types/result';

export function validateProject(input: unknown): AppResult<Project> {
  const parsed = projectSchema.safeParse(input);

  if (!parsed.success) {
    return err('INVALID_PROJECT', parsed.error.issues.map((issue) => issue.message).join(', '));
  }

  return ok(parsed.data);
}
