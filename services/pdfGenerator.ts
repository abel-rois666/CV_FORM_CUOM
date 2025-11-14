import type { CVData, AcademicRecord } from '../types';

declare global {
    interface Window {
        jspdf: any;
    }
}

const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    // Check for YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const [year, month, day] = dateStr.split('-');
        return `${day}/${month}/${year}`;
    }
    return dateStr; // Return original if not in the expected format
};


export const generatePdf = (data: CVData, photo: string | null) => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 15;
    let y = 15;

    // Helper to print a bold label and a normal value
    const printBoldAndNormal = (boldText: string, normalText: string, x: number, currentY: number) => {
        doc.setFont('helvetica', 'bold');
        doc.text(boldText, x, currentY);
        const boldWidth = doc.getTextWidth(boldText);
        doc.setFont('helvetica', 'normal');
        doc.text(normalText, x + boldWidth, currentY);
    };

    // --- HEADER ---
    const photoBoxY = y;
    const photoBoxX = pageWidth - margin - 30;

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Centro Universitario Oriente de México', pageWidth / 2, y, { align: 'center' });

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Curriculum de Vida', pageWidth / 2, y + 10, { align: 'center' });

    doc.setDrawColor(0);
    doc.rect(photoBoxX, photoBoxY, 30, 40);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Fotografía', photoBoxX + 8, photoBoxY + 22);
    if (photo) {
        doc.addImage(photo, 'JPEG', photoBoxX + 1, photoBoxY + 1, 28, 38);
    }

    y = photoBoxY + 40 + 10; // Position y below the photo box

    doc.setFontSize(10);
    printBoldAndNormal('CAMPUS: ', data.personal.campus, margin, y);
    
    const dateLabel = 'FECHA DE EXPEDICIÓN: ';
    const dateValue = formatDate(data.personal.date);
    doc.setFont('helvetica', 'normal');
    const dateValueWidth = doc.getTextWidth(dateValue);
    doc.text(dateValue, pageWidth - margin, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(dateLabel, pageWidth - margin - dateValueWidth, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    
    y += 10;

    // --- DYNAMIC SECTIONS ---
    const drawSectionHeader = (title: string) => {
        if (y > pageHeight - 20) {
            doc.addPage();
            y = 20;
        }
        doc.setFillColor(0, 0, 0);
        doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.text(title, margin + 2, y + 5.5);
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        y += 12;
    };

    drawSectionHeader('Datos Generales');
    
    const x_col2 = margin + 70;
    const x_col3 = margin + 120;

    printBoldAndNormal('Nombre: ', `${data.personal.paternalLastName} ${data.personal.maternalLastName} ${data.personal.firstName}`, margin, y);
    y += 7;
    printBoldAndNormal('Domicilio: ', `${data.personal.address.street} ${data.personal.address.number} ${data.personal.address.details}`, margin, y);
    y += 7;
    printBoldAndNormal('Colonia: ', data.personal.address.colonia, margin, y);
    printBoldAndNormal('Municipio/Delegación: ', data.personal.address.municipality, pageWidth / 2, y);
    y += 7;
    printBoldAndNormal('Ciudad: ', data.personal.address.city, margin, y);
    printBoldAndNormal('Código Postal: ', data.personal.address.zip, pageWidth / 2 + 40, y);
    y += 7;
    printBoldAndNormal('Tel. Casa: ', data.personal.phone.home, margin, y);
    printBoldAndNormal('Tel. Recados: ', data.personal.phone.errands, margin + 60, y);
    printBoldAndNormal('Tel. Oficina: ', data.personal.phone.office, margin + 120, y);
    y += 7;
    printBoldAndNormal('Celular: ', data.personal.phone.mobile, margin, y);
    printBoldAndNormal('E-mail: ', data.personal.email, margin + 60, y);
    y += 7;
    printBoldAndNormal('Lugar y Fecha de Nacimiento: ', `${data.personal.birth.place}, ${data.personal.birth.date}`, margin, y);
    y += 7;
    printBoldAndNormal('RFC: ', data.personal.rfc, margin, y);
    printBoldAndNormal('CURP: ', data.personal.curp, x_col2, y);
    y += 7;
    printBoldAndNormal('Estado Civil: ', data.personal.civilStatus, margin, y);
    printBoldAndNormal('Nacionalidad: ', data.personal.nationality, x_col2, y);
    y += 7;
    printBoldAndNormal('Num. Afiliación a IMSS: ', data.personal.imss, margin, y);
    y+= 10;

    drawSectionHeader('Datos Familiares');
    
    printBoldAndNormal('En caso de accidente comunicarse con: ', data.family.emergencyContact.name, margin, y);
    y += 7;
    printBoldAndNormal('Teléfono: ', data.family.emergencyContact.phone, margin, y);
    printBoldAndNormal('Parentesco: ', data.family.emergencyContact.relationship, x_col2, y);
    y += 10;
    
    if (y > pageHeight - 20) doc.addPage();
    y = y > pageHeight - 20 ? 20 : y;

    drawSectionHeader('Antecedentes Académicos');
    data.academics.forEach((record) => {
        if (record.institution || record.program) {
            if (y > pageHeight - 40) { doc.addPage(); y = 20; }
            doc.setFont('helvetica', 'bold');
            doc.text(`${record.level}:`, margin, y);
            y += 7;
            printBoldAndNormal('Institución: ', record.institution, margin + 5, y);
            printBoldAndNormal('Programa: ', record.program, margin + 80, y);
            y += 7;
            printBoldAndNormal('Año de Término: ', record.completionYear, margin + 5, y);
            printBoldAndNormal('Título: ', record.hasTitle ? 'SÍ' : 'NO', margin + 80, y);
            printBoldAndNormal('Cédula: ', record.cedula, margin + 110, y);
            y += 10;
        }
    });

    drawSectionHeader('Conocimientos de Idiomas');
    const langText = data.languages.map(lang => `${lang.name}: ${lang.level}%`).join('   ');
    doc.text(langText, margin, y);
    y += 10;

    drawSectionHeader('Cursos Impartidos');
    if(data.courses.length > 0) {
        (doc as any).autoTable({
            head: [['Nombre del Curso']],
            body: data.courses.map(c => [c.name]),
            startY: y, theme: 'grid',
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    } else {
        y += 5;
    }
    
    printBoldAndNormal('¿Ha dirigido tesis?: ', data.thesisDirected.hasDirected ? 'SÍ' : 'NO', margin, y);
    printBoldAndNormal('Cuántas: ', `${data.thesisDirected.count}`, margin + 70, y);
    y += 7;
    printBoldAndNormal('¿Ha participado como jurado en examenes profesionales?: ', data.examJury.hasParticipated ? 'SÍ' : 'NO', margin, y);
    printBoldAndNormal('Cuántos: ', `${data.examJury.count}`, margin + 120, y);
    y += 10;

    drawSectionHeader('Trayectoria Docente');
    data.teachingHistory.forEach((item) => {
        if (y > pageHeight - 60) { doc.addPage(); y = 20; }
        printBoldAndNormal('Institución: ', item.institution, margin, y);
        printBoldAndNormal('Vigente: ', item.current ? 'SÍ' : 'NO', margin + 100, y);
        printBoldAndNormal('Horas: ', item.hours, margin + 130, y);
        y += 7;
        printBoldAndNormal('Domicilio: ', item.domicile, margin, y);
        y += 7;
        printBoldAndNormal('Teléfono: ', item.phone, margin, y);
        printBoldAndNormal('Periodo: ', `${formatDate(item.periodFrom)} a ${formatDate(item.periodTo)}`, margin + 80, y);
        y += 7;

        const selectedLevels = Object.entries(item.academicLevels)
            .filter(([, isSelected]) => isSelected)
            .map(([levelKey]) => {
                const levelMap: { [key: string]: string } = {
                    basico: 'Básico',
                    medioSuperior: 'Medio Superior',
                    superior: 'Superior',
                    posgrado: 'Posgrado'
                };
                return levelMap[levelKey];
            })
            .filter(Boolean)
            .join(', ');

        if (selectedLevels) {
            printBoldAndNormal('Nivel Académico Impartido: ', selectedLevels, margin, y);
            y += 7;
        }

        if ((item.academicLevels.superior || item.academicLevels.posgrado) && item.programsTaught.length > 0) {
            const programsLabel = 'Licenciaturas/Posgrados: ';
            doc.setFont('helvetica', 'bold');
            doc.text(programsLabel, margin, y);
            const labelWidth = doc.getTextWidth(programsLabel);
            doc.setFont('helvetica', 'normal');
            const programsText = item.programsTaught.join(', ');
            const programsMaxWidth = pageWidth - margin * 2 - labelWidth;
            const programsLines = doc.splitTextToSize(programsText, programsMaxWidth);
            doc.text(programsLines, margin + labelWidth, y);
            y += programsLines.length * 5 + 2; 
        }

        printBoldAndNormal('Jefe Inmediato: ', item.immediateSuperior, margin, y);
        y += 7;
        
        // Asignaturas with text wrapping
        doc.setFont('helvetica', 'bold');
        const assignmentsLabel = 'Asignaturas: ';
        doc.text(assignmentsLabel, margin, y);
        const assignmentsLabelWidth = doc.getTextWidth(assignmentsLabel);
        doc.setFont('helvetica', 'normal');
        const assignmentsMaxWidth = pageWidth - margin * 2 - assignmentsLabelWidth;
        const assignmentsLines = doc.splitTextToSize(item.assignments, assignmentsMaxWidth);
        doc.text(assignmentsLines, margin + assignmentsLabelWidth, y);
        y += assignmentsLines.length * 5; // Heuristic for line height
        y += 10; // Margin after
    });

    // Fix: Correctly right-align text with mixed styles by calculating widths and using two text calls, instead of passing an extra argument.
    const teachingExpLabel = 'Total de Años de Experiencia Docente: ';
    const teachingExpValue = `${data.totalTeachingExperience}`;
    doc.setFont('helvetica', 'normal');
    const teachingExpValueWidth = doc.getTextWidth(teachingExpValue);
    doc.text(teachingExpValue, pageWidth - margin, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(teachingExpLabel, pageWidth - margin - teachingExpValueWidth, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    y += 10;
    
    drawSectionHeader('Trayectoria Laboral');
     data.laborHistory.forEach((item) => {
        if (y > pageHeight - 60) { doc.addPage(); y = 20; }
        printBoldAndNormal('Empresa: ', item.company, margin, y);
        printBoldAndNormal('Vigente: ', item.current ? 'SÍ' : 'NO', margin + 120, y);
        y += 7;
        printBoldAndNormal('Domicilio: ', item.domicile, margin, y);
        y += 7;
        printBoldAndNormal('Teléfono: ', item.phone, margin, y);
        printBoldAndNormal('Puesto: ', item.position, margin + 80, y);
        y += 7;
        printBoldAndNormal('Periodo: ', `${formatDate(item.periodFrom)} a ${formatDate(item.periodTo)}`, margin, y);
        printBoldAndNormal('Sueldo Final: ', `$${item.finalSalary}`, margin + 120, y);
        y += 7;
        printBoldAndNormal('Jefe Inmediato: ', item.immediateSuperior, margin, y);
        y += 15;
    });
    // Fix: Correctly right-align text with mixed styles by calculating widths and using two text calls, instead of passing an extra argument.
    const laborExpLabel = 'Total de Años de Experiencia Laboral: ';
    const laborExpValue = `${data.totalLaborExperience}`;
    doc.setFont('helvetica', 'normal');
    const laborExpValueWidth = doc.getTextWidth(laborExpValue);
    doc.text(laborExpValue, pageWidth - margin, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(laborExpLabel, pageWidth - margin - laborExpValueWidth, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    y += 20;

    doc.setFontSize(9);
    doc.text('Manifiesto que los datos antes descritos son reales y fidedignos, otorgo a la institución autorización', margin, y);
    y += 5;
    doc.text('para solicitar informes:', margin, y);
    doc.text(`SÍ [${data.consent ? 'X' : ' '}]`, margin + 50, y);
    doc.text(`NO [${!data.consent ? 'X' : ' '}]`, margin + 70, y);
    y += 20;
    
    doc.line(pageWidth / 2 - 40, y, pageWidth / 2 + 40, y);
    y += 5;
    doc.text('Firma del Profesor', pageWidth / 2, y, { align: 'center' });


    doc.save('curriculum.pdf');
};