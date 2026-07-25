import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { ContentPost, NicheBlueprint, ProjectProfile } from '../types';

// Export Content Calendar to Excel (.xlsx) with Persian UTF-8 support
export function exportCalendarToExcel(posts: ContentPost[], projectTitle: string) {
  const data = posts.map((p, idx) => ({
    'ردیف': idx + 1,
    'روز': `روز ${p.dayNumber}`,
    'پلتفرم': p.platform,
    'فرمت': p.format,
    'عنوان محتوا': p.title,
    'قلاب اولیه (Hook)': p.hook,
    'پیشنهاد لید (Lead Hook)': p.leadHook || '',
    'دعوت به عمل (CTA)': p.callToAction,
    'ستون محتوایی': p.pillarName,
    'زمان انتشار': p.bestPostingTime,
    'وضعیت': p.status === 'Published' ? 'منتشرشده' : p.status === 'Ready' ? 'آماده انتشار' : p.status === 'Draft' ? 'پیش‌نویس' : 'برنامه‌ریزی‌شده',
    'هشتگ‌ها': (p.hashtags || []).join(' '),
    'کاپشن کامل': p.caption,
    'توصیف تصویر/کاور': p.visualPrompt,
    'نکته تعاملی': p.engagementTips || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Set sheet direction to RTL if supported
  if (!worksheet['!views']) worksheet['!views'] = [];
  worksheet['!views'].push({ RTL: true });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'تقویم محتوایی');

  const fileName = `Content_Calendar_${projectTitle.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

// Export to Markdown file
export function exportToMarkdown(profile: ProjectProfile) {
  let md = `# تقویم محتوایی و شناسنامه برند: ${profile.title}\n\n`;
  md += `تاریخ بروزرسانی: ${new Date(profile.updatedAt).toLocaleDateString('fa-IR')}\n\n`;

  if (profile.blueprint) {
    const b = profile.blueprint;
    md += `## 🎯 شناسنامه برند و نیچ\n`;
    md += `- **نیچ اصلی:** ${b.nicheName}\n`;
    md += `- **زیرنیچ:** ${b.subNiche}\n`;
    md += `- **ارزش پیشنهادی (UVP):** ${b.valueProposition}\n`;
    md += `- **آواتار مخاطب هدف:** ${b.audienceAvatar}\n\n`;

    md += `### 📊 ستون‌های محتوایی\n`;
    b.contentPillars.forEach(p => {
      md += `- **${p.name} (${p.percentage}%):** ${p.description}\n`;
    });
    md += `\n`;

    md += `### 🧲 ایده‌های لید مگنت\n`;
    b.leadMagnetIdeas.forEach(idea => {
      md += `- ${idea}\n`;
    });
    md += `\n`;
  }

  md += `## 📅 تقویم محتوایی (${profile.calendar.length} پست)\n\n`;
  profile.calendar.forEach(post => {
    md += `### روز ${post.dayNumber}: ${post.title} (${post.platform} - ${post.format})\n`;
    md += `- **قلاب (Hook):** ${post.hook}\n`;
    md += `- **پیشنهاد لید:** ${post.leadHook}\n`;
    md += `- **دعوت به عمل:** ${post.callToAction}\n`;
    md += `- **ستون محتوایی:** ${post.pillarName}\n`;
    md += `- **زمان انتشار:** ${post.bestPostingTime}\n`;
    md += `- **وضعیت:** ${post.status}\n\n`;
    md += `**سناریو / متن اسلایدها:**\n`;
    if (Array.isArray(post.mainScriptOrSlides)) {
      post.mainScriptOrSlides.forEach((s, idx) => {
        md += `${idx + 1}. ${s}\n`;
      });
    } else {
      md += `${post.mainScriptOrSlides}\n`;
    }
    md += `\n**کاپشن:**\n${post.caption}\n\n`;
    md += `**هشتگ‌ها:** ${(post.hashtags || []).join(' ')}\n\n`;
    md += `---\n\n`;
  });

  const blob = new Blob(['\uFEFF' + md], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Content_Plan_${profile.title.replace(/\s+/g, '_')}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

// Export Profile as JSON backup
export function exportProfileJSON(profile: ProjectProfile) {
  const jsonStr = JSON.stringify(profile, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Backup_${profile.title.replace(/\s+/g, '_')}_${profile.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// Simple PDF Report Printer / Exporter
export function printPDFReport(profile: ProjectProfile) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const b = profile.blueprint;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="fa" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>گزارش تقویم محتوایی - ${profile.title}</title>
      <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap" rel="stylesheet">
      <style>
        body {
          font-family: 'Vazirmatn', sans-serif;
          direction: rtl;
          padding: 24px;
          color: #1e293b;
          background: #ffffff;
        }
        h1 { color: #0284c7; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
        h2 { color: #0f172a; margin-top: 24px; }
        .card {
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 16px;
          page-break-inside: avoid;
          background: #f8fafc;
        }
        .badge {
          display: inline-block;
          padding: 4px 8px;
          background: #e0f2fe;
          color: #0369a1;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          margin-left: 6px;
        }
        .meta { font-size: 14px; color: #64748b; margin-bottom: 8px; }
        .hook { font-weight: bold; color: #b91c1c; background: #fef2f2; padding: 8px; border-radius: 4px; margin: 8px 0; }
        .lead { background: #f0fdf4; color: #15803d; padding: 8px; border-radius: 4px; margin: 8px 0; }
        .caption { white-space: pre-wrap; background: #ffffff; padding: 12px; border: 1px dashed #cbd5e1; border-radius: 6px; }
      </style>
    </head>
    <body>
      <h1>گزارش راهبردی و تقویم محتوایی: ${profile.title}</h1>
      <p class="meta">تاریخ تنظیم: ${new Date().toLocaleDateString('fa-IR')} | تعداد کل پست‌ها: ${profile.calendar.length}</p>

      ${b ? `
        <div class="card" style="background: #eff6ff;">
          <h2>🎯 شناسنامه نیچ و برند</h2>
          <p><strong>نیچ اصلی:</strong> ${b.nicheName} (${b.subNiche})</p>
          <p><strong>ارزش پیشنهادی (UVP):</strong> ${b.valueProposition}</p>
          <p><strong>آواتار مخاطب هدف:</strong> ${b.audienceAvatar}</p>
          <h3>ستون‌های محتوا:</h3>
          <ul>
            ${b.contentPillars.map(p => `<li><strong>${p.name} (${p.percentage}%):</strong> ${p.description}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <h2>📅 برنامه‌ریزی پست‌ها</h2>
      ${profile.calendar.map(post => `
        <div class="card">
          <div>
            <span class="badge">روز ${post.dayNumber}</span>
            <span class="badge" style="background:#f1f5f9; color:#334155;">${post.platform}</span>
            <span class="badge" style="background:#fef3c7; color:#92400e;">${post.format}</span>
            <span class="badge" style="background:#f3e8ff; color:#6b21a8;">${post.pillarName}</span>
          </div>
          <h3 style="margin: 10px 0 6px 0;">${post.title}</h3>
          <div class="hook">🪝 قلاب (Hook): ${post.hook}</div>
          <div class="lead">🧲 پیشنهاد جذابی لید: ${post.leadHook}</div>
          <p><strong>دعوت به عمل (CTA):</strong> ${post.callToAction}</p>
          <p><strong>بهترین زمان انتشار:</strong> ${post.bestPostingTime}</p>
          <p><strong>سناریو / متن اصلی:</strong></p>
          <div>
            ${Array.isArray(post.mainScriptOrSlides) ? `<ol>${post.mainScriptOrSlides.map(s => `<li>${s}</li>`).join('')}</ol>` : `<p>${post.mainScriptOrSlides}</p>`}
          </div>
          <p><strong>کاپشن:</strong></p>
          <div class="caption">${post.caption}</div>
          <p><small>هشتگ‌ها: ${(post.hashtags || []).join(' ')}</small></p>
        </div>
      `).join('')}

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
