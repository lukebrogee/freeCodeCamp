import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { challengeTypes } from '@freecodecamp/shared/config/challenge-types';
import type { CompletedChallenge } from '../../redux/prop-types';
import { SolutionDisplayWidget } from '.';

const projectTitle = 'Palindrome Checker';

function renderWidget({
  completedChallenge,
  showUserCode = vi.fn(),
  showExamResults,
  displayContext = 'certification'
}: {
  completedChallenge: CompletedChallenge;
  showUserCode?: () => void;
  showExamResults?: () => void;
  displayContext?: 'timeline' | 'settings' | 'certification';
}) {
  render(
    <SolutionDisplayWidget
      completedChallenge={completedChallenge}
      projectTitle={projectTitle}
      displayContext={displayContext}
      showUserCode={showUserCode}
      showExamResults={showExamResults}
    />
  );
}

const completedExam: CompletedChallenge = {
  id: '647e22d18acb466c97ccbef8',
  challengeType: challengeTypes.exam,
  completedDate: 1695065170436,
  challengeFiles: null,
  examResults: {
    numberOfCorrectAnswers: 70,
    numberOfQuestionsInExam: 80,
    percentCorrect: 87.5,
    passingPercent: 70,
    passed: true,
    examTimeInSeconds: 2195
  }
};

describe('<SolutionDisplayWidget />', () => {
  it('shows the user code on click when the solution is stored as code', async () => {
    const user = userEvent.setup();
    const showUserCode = vi.fn();
    renderWidget({
      completedChallenge: {
        id: 'palindrome-checker',
        completedDate: 1655158158000,
        solution: 'function palindrome(str) { return true; }',
        challengeFiles: null
      },
      showUserCode
    });

    await user.click(
      screen.getByRole('button', {
        name: 'buttons.view settings.labels.solution-for'
      })
    );

    expect(showUserCode).toHaveBeenCalledTimes(1);
  });

  it('renders an external link when the solution is a project URL', () => {
    renderWidget({
      completedChallenge: {
        id: 'random-quote-machine',
        completedDate: 1655158158000,
        solution: 'https://codepen.io/camper/pen/abcdef',
        challengeFiles: null
      }
    });

    const link = screen.getByRole('link', {
      name: 'buttons.view settings.labels.solution-for (aria.opens-new-window)'
    });
    expect(link).toHaveAttribute(
      'href',
      'https://codepen.io/camper/pen/abcdef'
    );
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('renders a dropdown with solution and source links when a GitHub link is also stored', async () => {
    const user = userEvent.setup();
    renderWidget({
      completedChallenge: {
        id: 'metric-imperial-converter',
        completedDate: 1655158158000,
        solution: 'https://metric-imperial-converter.camper.repl.co',
        githubLink: 'https://github.com/camper/metric-imperial-converter',
        challengeFiles: null
      }
    });

    await user.click(
      screen.getByRole('button', {
        name: 'buttons.view settings.labels.solution-for'
      })
    );

    const solutionLink = screen.getByRole('menuitem', {
      name: 'certification.project.solution (aria.opens-new-window)'
    });
    expect(solutionLink).toHaveAttribute(
      'href',
      'https://metric-imperial-converter.camper.repl.co'
    );
    expect(solutionLink).toHaveAttribute('target', '_blank');

    const sourceLink = screen.getByRole('menuitem', {
      name: 'certification.project.source (aria.opens-new-window)'
    });
    expect(sourceLink).toHaveAttribute(
      'href',
      'https://github.com/camper/metric-imperial-converter'
    );
    expect(sourceLink).toHaveAttribute('target', '_blank');
  });

  it.each(['certification', 'timeline'] as const)(
    'only shows that the exam was passed in the %s context',
    displayContext => {
      renderWidget({
        completedChallenge: completedExam,
        showExamResults: vi.fn(),
        displayContext
      });

      expect(screen.getByText('learn.exam.passed')).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    }
  );

  it.each(['certification', 'timeline'] as const)(
    'shows that the exam was passed in the %s context when there are no exam results',
    displayContext => {
      renderWidget({
        completedChallenge: { ...completedExam, examResults: undefined },
        displayContext
      });

      expect(screen.getByText('learn.exam.passed')).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    }
  );

  it('shows the exam results button in the settings context', async () => {
    const user = userEvent.setup();
    const showExamResults = vi.fn();
    renderWidget({
      completedChallenge: completedExam,
      showExamResults,
      displayContext: 'settings'
    });

    await user.click(
      screen.getByRole('button', {
        name: 'buttons.view settings.labels.results-for'
      })
    );

    expect(showExamResults).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('learn.exam.passed')).not.toBeInTheDocument();
  });
});
