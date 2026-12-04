/**
 * CovGen cover template engine.
 *
 * Admin uploads a single HTML file containing <style> + cover markup.
 * Data is bound through {{placeholder}} tokens:
 *
 *  AUTO (prefilled from student profile, still editable):
 *    {{studentName}} {{studentId}} {{department}} {{section}} {{semester}} {{universityName}}
 *
 *  MANUAL (form fields):
 *    {{assignmentType}} {{courseTitle}} {{courseCode}}
 *    {{teacherName}} {{teacherDesignation}} {{submissionDate}}
 *    {{departmentFull}}
 *
 *  Any other {{customKey}} becomes a custom form field automatically.
 *  Optional labels override inside the HTML:
 *    <!-- covgen:labels {"customKey":"Nice Label"} -->
 */
export const AUTO_FIELD_KEYS = {
    studentName: "Student's Name",
    studentId: 'Student ID',
    department: 'Department (short)',
    section: 'Section',
    semester: 'Semester',
    universityName: 'University Name',
};
export const MANUAL_FIELD_KEYS = {
    assignmentType: 'Cover Type (Assignment / Lab Report)',
    courseTitle: 'Course Title',
    courseCode: 'Course Code',
    teacherName: "Teacher's Name",
    teacherDesignation: "Teacher's Designation",
    departmentFull: 'Department (full line)',
    submissionDate: 'Submission Date',
};
const KNOWN_KEYS = { ...AUTO_FIELD_KEYS, ...MANUAL_FIELD_KEYS };
export function titleize(key) {
    return key
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .replace(/^\w/, (c) => c.toUpperCase());
}
/** Extract optional label overrides: <!-- covgen:labels {"key":"Label"} --> */
export function extractLabelOverrides(html) {
    const out = {};
    const re = /<!--\s*covgen:labels\s+({[\s\S]*?})\s*-->/;
    const m = html.match(re);
    if (m) {
        try {
            const parsed = JSON.parse(m[1]);
            Object.entries(parsed).forEach(([k, v]) => {
                if (typeof v === 'string')
                    out[k] = v;
            });
        }
        catch {
            /* ignore malformed labels */
        }
    }
    return out;
}
/** Scan HTML for {{placeholder}} tokens and build ordered field definitions. */
export function extractFields(html) {
    const labels = extractLabelOverrides(html);
    const found = [];
    const re = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
    let m;
    while ((m = re.exec(html)) !== null) {
        if (!found.includes(m[1]))
            found.push(m[1]);
    }
    return found.map((key) => ({
        key,
        label: labels[key] || KNOWN_KEYS[key] || titleize(key),
        auto: key in AUTO_FIELD_KEYS,
        required: !key.toLowerCase().includes('optional'),
        defaultValue: '',
    }));
}
/** Default values for auto fields from a student profile. */
export function autoDefaults(profile) {
    return {
        studentName: profile.fullName || '',
        studentId: profile.studentId || '',
        department: profile.department || '',
        section: profile.section || '',
        semester: profile.semester || '',
        universityName: profile.university || '',
    };
}
export function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
/** Replace {{tokens}} with values; unknown/empty tokens collapse to nothing. */
export function applyValues(html, values) {
    return html.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
        const v = values[key];
        return v !== undefined && v !== null && String(v).length > 0 ? escapeHtml(String(v)) : '';
    });
}
/** Wrap raw admin HTML into a full standalone document for the preview iframe. */
export function buildPreviewDocument(html, values) {
    const body = applyValues(html, values);
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Hind+Siliguri:wght@400;600;700&family=Poppins:wght@300;400;500;600;700;800;900&family=Roboto+Slab:wght@400;700;900&family=Georgia&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #f0ece6; -webkit-font-smoothing: antialiased; }
  body { display: flex; justify-content: center; padding: 24px 8px; }
</style>
</head>
<body>
${body}
</body>
</html>`;
}
/** Standard starter template offered to admins in the panel. */
export const STARTER_TEMPLATE = `<!-- CovGen cover style — single file: <style> + markup
     Bind data with {{placeholders}}, e.g. {{studentName}} -->
<style>
  .a4-sheet {
    width: 794px; min-height: 1123px; background: #fff;
    margin: 0 auto; padding: 70px 60px;
    display: flex; flex-direction: column;
    font-family: 'Georgia', serif; color: #1c1c1c;
    outline: 1px solid #e5e5e5;
  }
  .univ { text-align: center; font-size: 34px; font-weight: 700; letter-spacing: 1px; }
  .dept { text-align: center; font-size: 16px; margin-top: 8px; }
  .rule { width: 220px; height: 2px; background: #1c1c1c; margin: 18px auto; }
  .type { text-align: center; font-size: 26px; letter-spacing: 4px; margin: 60px 0 40px; font-weight: 700; }
  .course { text-align: center; font-size: 17px; line-height: 2; }
  .two-col { display: flex; justify-content: space-between; gap: 40px; margin-top: 90px;
             background: #f7f7f7; padding: 24px 28px; border-radius: 6px; }
  .two-col h4 { margin: 0 0 10px; text-decoration: underline; font-size: 14px; letter-spacing: 1px; }
  .two-col .name { font-size: 18px; font-weight: 700; margin-bottom: 6px; }
  .two-col p { margin: 0; font-size: 14px; line-height: 1.7; }
  .date { text-align: center; font-weight: 700; margin-top: auto; padding-top: 40px; }
</style>

<div class="a4-sheet">
  <div class="univ">{{universityName}}</div>
  <div class="dept">{{departmentFull}}</div>
  <div class="rule"></div>
  <div class="type">{{assignmentType}}</div>
  <div class="course">
    Course Title: <b>{{courseTitle}}</b><br/>
    Course Code: <b>{{courseCode}}</b>
  </div>
  <div class="two-col">
    <div>
      <h4>SUBMITTED BY</h4>
      <div class="name">{{studentName}}</div>
      <p>Student ID: {{studentId}}<br/>{{semester}} &nbsp;|&nbsp; Sec-{{section}}</p>
    </div>
    <div>
      <h4>SUBMITTED TO</h4>
      <div class="name">{{teacherName}}</div>
      <p>{{teacherDesignation}}<br/>{{departmentFull}}</p>
    </div>
  </div>
  <div class="date">Date of Submission: {{submissionDate}}</div>
</div>`;
