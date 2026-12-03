import { describe, it, expect } from 'vitest';
import {
  bothLinks,
  examWithoutResults,
  examWithResults,
  invalidGithubLink,
  legacySolution,
  multifilePythonSolution,
  multifileSolution,
  onlyGithubLink,
  onlySolution,
  withChallenges
} from './__fixtures__/completed-challenges';
import { getSolutionDisplayType } from './solution-display-type';

describe('getSolutionDisplayType', () => {
  it('should handle missing solutions', () => {
    expect(getSolutionDisplayType(onlyGithubLink)).toBe('none');
  });
  it('should handle legacy solutions', () => {
    expect(getSolutionDisplayType(legacySolution)).toBe('showUserCode');
  });
  it('should handle solutions with files', () => {
    expect(getSolutionDisplayType(withChallenges)).toBe('showUserCode');
    expect(getSolutionDisplayType(multifileSolution)).toBe(
      'showMultifileProjectSolution'
    );
    expect(getSolutionDisplayType(multifilePythonSolution)).toBe(
      'showUserCode'
    );
  });
  it('should handle solutions with a single valid url', () => {
    expect(getSolutionDisplayType(onlySolution)).toBe('showProjectLink');
    expect(getSolutionDisplayType(invalidGithubLink)).toBe('showProjectLink');
  });
  it('should handle solutions with both links', () => {
    expect(getSolutionDisplayType(bothLinks)).toBe('showProjectAndGithubLinks');
  });
  it('should handle exams with or without results', () => {
    expect(getSolutionDisplayType(examWithResults)).toBe('showExamResults');
    expect(getSolutionDisplayType(examWithoutResults)).toBe('showExamResults');
  });
});
