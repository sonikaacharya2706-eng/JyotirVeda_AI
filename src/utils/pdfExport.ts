import { jsPDF } from 'jspdf';
import { PanchangaDay, UserProfile, EventReminder, UserRole } from '../types/panchanga';
import { formatDateDDMMYYYY } from './panchangaEngine';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Exports a full monthly Panchang to a clean, formatted PDF document.
 */
export function exportMonthlyPanchangToPDF(
  days: PanchangaDay[],
  year: number,
  month: number,
  profile: UserProfile,
  reminders: EventReminder[] = []
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const monthName = MONTH_NAMES[month] || `Month ${month + 1}`;
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(180, 83, 9); // Amber 700
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('JYOTIRVEDA VEDIC PANCHANGA', pageWidth / 2, 11, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `${monthName} ${year}  |  Location: ${profile.location}  |  Sampradaya: ${profile.sampradaya.toUpperCase()}`,
    pageWidth / 2,
    18,
    { align: 'center' }
  );

  // Subheader Info
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'italic');
  doc.text(
    `Prepared for Devotee: ${profile.name} (Role: ${profile.role}) | High Precision Lahiri Ayanamsha`,
    14,
    32
  );

  // Table Headers
  let y = 38;
  doc.setFillColor(245, 245, 240);
  doc.rect(14, y, pageWidth - 28, 7, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(14, y, pageWidth - 28, 7, 'S');

  doc.setTextColor(40, 40, 40);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');

  doc.text('Date & Day', 16, y + 5);
  doc.text('Tithi (Paksha)', 48, y + 5);
  doc.text('Nakshatra', 88, y + 5);
  doc.text('Sunrise / Sunset', 124, y + 5);
  doc.text('Shubha / Rahu Kalam', 158, y + 5);

  y += 8;

  // Day Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);

  days.forEach((day, index) => {
    // Check page overflow
    if (y > 275) {
      doc.addPage();
      y = 18;

      // Repeat Header on new page
      doc.setFillColor(245, 245, 240);
      doc.rect(14, y, pageWidth - 28, 7, 'F');
      doc.setDrawColor(200, 200, 200);
      doc.rect(14, y, pageWidth - 28, 7, 'S');

      doc.setTextColor(40, 40, 40);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text('Date & Day', 16, y + 5);
      doc.text('Tithi (Paksha)', 48, y + 5);
      doc.text('Nakshatra', 88, y + 5);
      doc.text('Sunrise / Sunset', 124, y + 5);
      doc.text('Shubha / Rahu Kalam', 158, y + 5);

      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
    }

    // Row alternating background
    if (index % 2 === 0) {
      doc.setFillColor(252, 252, 250);
      doc.rect(14, y - 1, pageWidth - 28, 7, 'F');
    }

    // Highlight festivals or special days
    if (day.specialEvents && day.specialEvents.length > 0) {
      doc.setFillColor(254, 243, 199); // Amber 100
      doc.rect(14, y - 1, pageWidth - 28, 7, 'F');
    }

    doc.setTextColor(20, 20, 20);
    const dateFormatted = `${day.dateStr.slice(8)} ${day.vara.slice(0, 3)}`;
    doc.text(dateFormatted, 16, y + 4);

    const tithiText = `${day.tithi.name.slice(0, 16)} (${day.tithi.paksha[0]})`;
    doc.text(tithiText, 48, y + 4);

    const nakshatraText = day.nakshatra.name.slice(0, 16);
    doc.text(nakshatraText, 88, y + 4);

    const sunText = `${day.sunrise} - ${day.sunset}`;
    doc.text(sunText, 124, y + 4);

    const timingsText = `${day.shubhaTimings.abhijit.slice(0, 11)} | R: ${day.ashubhaTimings.rahuKalam.slice(0, 11)}`;
    doc.text(timingsText, 158, y + 4);

    y += 7;
  });

  // Include complete Udupi Sri Krishna Panchanga details for single-day daily reports
  if (days.length === 1) {
    const singleDay = days[0];
    const hasExtras = Boolean(
      singleDay.agniVasa ||
      singleDay.gowriDay?.length ||
      singleDay.horaSchedule?.length ||
      singleDay.durMuhurtas?.length
    );

    if (hasExtras) {
      y += 6;
      doc.setFillColor(180, 83, 9);
      doc.rect(14, y, pageWidth - 28, 6, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('UDUPI SRI KRISHNA PANCHANGA DAILY DETAILS', 16, y + 4.2);

      y += 9;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(35, 35, 35);

      const summaryLines = [
        `Durmuhurta: ${singleDay.durMuhurtas?.join(', ') || singleDay.ashubhaTimings.durMuhurta}  |  Sarvartha Siddhi Yoga: ${singleDay.hasSarvarthaSiddhi ? 'Yes' : 'No'}  |  Dravida Solar Day: ${singleDay.dravidaSolarDay ?? '-'}`,
        `Agni Vasa: ${singleDay.agniVasa || '-'}  |  Chandra Vasa: ${singleDay.chandraVasa || '-'}`,
        `Disha Shoola: ${singleDay.dishaShoola || '-'}  |  Rahukala Vasa: ${singleDay.rahukalaVasa || '-'}`,
        `Chandrashtama Rashi: ${singleDay.chandrashtamaRashi || '-'}`,
        `Chandrashtama Padas: ${(singleDay.chandrashtamaPadas || []).join(', ')}`,
      ];

      summaryLines.forEach((line) => {
        const wrapped = doc.splitTextToSize(line, pageWidth - 32);
        wrapped.forEach((wl: string) => {
          if (y > 278) {
            doc.addPage();
            y = 18;
          }
          doc.text(wl, 16, y);
          y += 4.5;
        });
      });

      if (singleDay.gowriDay?.length) {
        y += 2;
        doc.setFont('helvetica', 'bold');
        doc.text('Gowri Panchanga (Day):', 16, y);
        y += 4.5;
        doc.setFont('helvetica', 'normal');
        const gDayStr = singleDay.gowriDay.map((g) => `${g.label} (${g.time})`).join('  |  ');
        doc.splitTextToSize(gDayStr, pageWidth - 32).forEach((wl: string) => {
          if (y > 278) { doc.addPage(); y = 18; }
          doc.text(wl, 16, y);
          y += 4.2;
        });
      }

      if (singleDay.gowriNight?.length) {
        y += 2;
        doc.setFont('helvetica', 'bold');
        doc.text('Gowri Panchanga (Night):', 16, y);
        y += 4.5;
        doc.setFont('helvetica', 'normal');
        const gNightStr = singleDay.gowriNight.map((g) => `${g.label} (${g.time})`).join('  |  ');
        doc.splitTextToSize(gNightStr, pageWidth - 32).forEach((wl: string) => {
          if (y > 278) { doc.addPage(); y = 18; }
          doc.text(wl, 16, y);
          y += 4.2;
        });
      }

      if (singleDay.horaSchedule?.length) {
        y += 2;
        doc.setFont('helvetica', 'bold');
        doc.text('Dinada Hora Muhurta (24 Horas):', 16, y);
        y += 4.5;
        doc.setFont('helvetica', 'normal');
        const horaStr = singleDay.horaSchedule
          .map((h) => `${h.period[0]}${h.hourIndex} ${h.planet} (${h.time})`)
          .join('  |  ');
        doc.splitTextToSize(horaStr, pageWidth - 32).forEach((wl: string) => {
          if (y > 278) { doc.addPage(); y = 18; }
          doc.text(wl, 16, y);
          y += 4.2;
        });
      }
    }
  }

  // Reminders Section if any
  if (reminders.length > 0) {
    if (y > 240) {
      doc.addPage();
      y = 20;
    } else {
      y += 8;
    }

    doc.setFillColor(180, 83, 9);
    doc.rect(14, y, pageWidth - 28, 6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('DEVOTEE SCHEDULED VRATS & EVENTS THIS MONTH', 16, y + 4.2);

    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(40, 40, 40);

    reminders.slice(0, 12).forEach((rem) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(`• [${formatDateDDMMYYYY(rem.dateStr)}] ${rem.title} (${rem.category.toUpperCase()}) ${rem.notes ? '- ' + rem.notes.slice(0, 50) : ''}`, 16, y + 3);
      y += 5.5;
    });
  }

  // Footer on current page
  doc.setFontSize(7);
  doc.setTextColor(140, 140, 140);
  doc.text('Generated via JyotirVeda AI - Context-Aware Vedic Panchanga & Room DB Engine', pageWidth / 2, 290, {
    align: 'center',
  });

  doc.save(`Panchanga_${monthName}_${year}.pdf`);
}

/**
 * Exports personal devotee reminders and vrats exclusively to PDF format.
 */
export function exportRemindersToPDF(
  reminders: EventReminder[],
  userRole?: UserRole,
  profile?: UserProfile
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(153, 27, 27); // Red 800
  doc.rect(0, 0, pageWidth, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('DEVOTEE VRATS & SACRED REMINDERS', pageWidth / 2, 10.5, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Role: ${(userRole || 'General').toUpperCase()} | Generated: ${formatDateDDMMYYYY(new Date())}`,
    pageWidth / 2,
    17.5,
    { align: 'center' }
  );

  let y = 34;

  if (profile) {
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.text(`Profile: ${profile.name} | Gotra: ${profile.gotra || 'N/A'} | Sampradaya: ${profile.sampradaya}`, 14, y);
    y += 8;
  }

  // Table header
  doc.setFillColor(245, 245, 240);
  doc.rect(14, y, pageWidth - 28, 7, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(14, y, pageWidth - 28, 7, 'S');

  doc.setTextColor(40, 40, 40);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Date', 16, y + 5);
  doc.text('Category', 45, y + 5);
  doc.text('Event Title & Tithi Context', 75, y + 5);
  doc.text('Status / Alerts', 155, y + 5);

  y += 9;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  reminders.forEach((rem, idx) => {
    if (y > 275) {
      doc.addPage();
      y = 20;

      // Table Header on new page
      doc.setFillColor(245, 245, 240);
      doc.rect(14, y, pageWidth - 28, 7, 'F');
      doc.rect(14, y, pageWidth - 28, 7, 'S');
      doc.setTextColor(40, 40, 40);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.text('Date', 16, y + 5);
      doc.text('Category', 45, y + 5);
      doc.text('Event Title & Tithi Context', 75, y + 5);
      doc.text('Status / Alerts', 155, y + 5);

      y += 9;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
    }

    if (idx % 2 === 0) {
      doc.setFillColor(252, 252, 250);
      doc.rect(14, y - 2, pageWidth - 28, 8, 'F');
    }

    doc.setTextColor(20, 20, 20);
    doc.text(formatDateDDMMYYYY(rem.dateStr), 16, y + 3.5);

    const catBadge = rem.category.replace('_', ' ').toUpperCase();
    doc.text(catBadge.slice(0, 14), 45, y + 3.5);

    const titleDisplay = `${rem.title} ${rem.tithiName ? `(${rem.tithiName})` : ''}`;
    doc.text(titleDisplay.slice(0, 42), 75, y + 3.5);

    const statusText = rem.isCompleted ? 'Completed' : `${rem.notifyDaysBefore?.join(',') || '1'}d alert`;
    doc.text(statusText, 155, y + 3.5);

    if (rem.notes) {
      y += 5;
      doc.setFontSize(7);
      doc.setTextColor(110, 110, 110);
      doc.text(`   Notes: ${rem.notes.slice(0, 75)}`, 75, y + 2.5);
      doc.setFontSize(8);
    }

    y += 7.5;
  });

  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text('JyotirVeda AI Reminders Schedule | Exported in compliance with PDF standards', pageWidth / 2, 290, {
    align: 'center',
  });

  doc.save(`JyotirVeda_Reminders_${new Date().toISOString().slice(0, 10)}.pdf`);
}
