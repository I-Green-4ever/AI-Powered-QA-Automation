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

test.describe('DS-129 Case-only duplicate name on edit', () => {
  test('TC-027 - Editing to a case-only variant of another program name is rejected', async ({
    page,
  }) => {
    const programs = new ProgramsPage(page);
    const suffix = uniqueSuffix();
    const nameA = `I.G. Case Dup Alpha ${suffix}`;
    const nameB = `I.G. Case Dup Beta ${suffix}`;
    const caseVariant = nameA.toLowerCase();

    await createProgram(page, nameA, 'I.G. case-dup alpha');
    await createProgram(page, nameB, 'I.G. case-dup beta');

    const edit = await openEditModal(page, nameB);
    await edit.fillProgramName(caseVariant);
    await edit.clickSave();

    await expect(edit.dialog).toBeVisible();
    await expect(edit.programNameInput).toHaveValue(caseVariant);

    await expect(programs.exactText(nameA)).toHaveCount(1);
    await expect(programs.exactText(nameB)).toHaveCount(1);
    await expect(programs.exactText(caseVariant)).toHaveCount(0);
  });
});
