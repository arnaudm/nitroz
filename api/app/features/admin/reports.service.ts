import ErrorReport from '../../models/ErrorReport';
import User from '../../models/User';
import { SHEET_LABELS } from '../error-reports/error-reports.service';
import type { Sheet } from '../error-reports/error-reports.dto';
import { getChapterContent } from '../tracks/chapters.service';
import type { ReportRow } from './admin.dto';

const MAX_REPORTS = 50;

// Les signalements, les plus récents d'abord : à traiter, ou déjà traités
export const listReports = async (handled: boolean): Promise<ReportRow[]> => {
  const reports = await ErrorReport.where(
    handled ? 'handled_at IS NOT NULL' : 'handled_at IS NULL',
    [],
  )
    .order('created_at desc')
    .limit(MAX_REPORTS)
    .list();
  const authors = reports.length
    ? await User.where({ id: [...new Set(reports.map((r) => r.user_id))] }).list()
    : [];
  return reports.map((r) => {
    const author = authors.find((u) => u.id === r.user_id);
    return {
      id: r.id,
      createdAt: r.created_at.toISOString(),
      chapter: `${r.chapter} · ${getChapterContent(r.track, r.chapter)?.title ?? ''}`.replace(
        / · $/,
        '',
      ),
      sheet: SHEET_LABELS[r.sheet as Sheet] ?? r.sheet,
      question: r.question_ref
        ? {
            label: r.question_label ?? r.question_ref,
            given: r.given_answer ?? '',
            expected: r.expected_answer ?? '',
          }
        : null,
      message: r.message,
      // la fiche du compte (US-46), pour répondre ou dépanner
      accountId: r.user_id,
      role: author?.role ?? 'student',
      handled: r.handled_at !== null,
    };
  });
};

export const countOpenReports = () => ErrorReport.where('handled_at IS NULL', []).count();

// Traité, ou rouvert
export const markReport = async (id: number, handled: boolean) => {
  const report = await ErrorReport.find(id);
  if (!report) {
    return false;
  }
  await report.update({ handled_at: handled ? new Date() : null });
  return true;
};
