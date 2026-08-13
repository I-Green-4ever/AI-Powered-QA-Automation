import { test, expect } from '../fixtures/cleanup.fixture';
import { createProgram } from './helpers/program';
import { openEditModal } from './helpers/programs-ui';
import { ProgramsPage } from '../pages/programs.page';
import { format } from 'date-fns';

function uniqueSuffix(): string {
  const now = new Date();
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  const ss = now.getSeconds().toString().padStart(2, '0');
  return `${format(now, 'dd/MMM/yyyy')} [${hh}:${mm}:${ss}]`;
}

test.describe('DS-131 Duplicate name rejection on edit', () => {
  test('TC-010 - Editing to a name that matches another program is rejected', async ({
    page,
  }) => {
    const programs = new ProgramsPage(page);
    const suffix = uniqueSuffix();
    const nameA = `I.G. Existing A ${suffix}`;
    const nameB = `I.G. Existing B ${suffix}`;

    await createProgram(page, nameA, 'I.G. existing A description');
    await createProgram(page, nameB, 'I.G. existing B description');

    const edit = await openEditModal(page, nameB);
    await edit.fillProgramName(nameA);
    await edit.clickSave();

    await expect(edit.dialog).toBeVisible();
    await expect(edit.programNameInput).toHaveValue(nameA);

    await expect(programs.exactText(nameA)).toHaveCount(1);
    await expect(programs.exactText(nameB)).toHaveCount(1);
  });
});
