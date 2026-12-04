/**
 * Shared types and helpers for the CovGen admin panel.
 */
import { authHeaders } from '@/lib/client-auth';
export const EXAM_TYPES = ['MID TERM', 'SEM FINAL', 'FINAL', 'QUIZ', 'OTHER'];
export const STYLE_DEPARTMENTS = ['ALL', 'CSE', 'EEE', 'CIVIL', 'BBA'];
export const QUESTION_DEPARTMENTS = ['CSE', 'EEE', 'CIVIL', 'BBA'];
/** Sample values that fill {{tokens}} in the live preview iframe. */
export const SAMPLE_PREVIEW_VALUES = {
    studentName: 'M Rayhan',
    studentId: '20242025010',
    department: 'CSE',
    section: 'A',
    semester: 'Fall-24',
    universityName: 'North Western University',
    assignmentType: 'ASSIGNMENT',
    courseTitle: 'Computer Fundamentals',
    courseCode: 'CSE-1101',
    teacherName: 'Md. Asaduzzaman',
    teacherDesignation: 'Assistant Professor',
    submissionDate: '20/12/2024',
    departmentFull: 'Department of Computer Science and Engineering',
};
/** Small JSON fetch helper: parses the payload and throws readable errors. */
export async function fetchJson(url, init) {
    const res = await fetch(url, {
        ...init,
        cache: 'no-store',
        headers: {
            ...authHeaders(),
            ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const message = data?.error || `Request failed (${res.status})`;
        throw new Error(message);
    }
    return data;
}
