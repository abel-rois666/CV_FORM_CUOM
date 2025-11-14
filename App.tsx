
import React, { useState, useCallback, useEffect } from 'react';
import type { CVData, LaborHistoryItem, TaughtCourse, WorkHistoryItem, Language, AcademicRecord, AcademicLevel } from './types';
import { generatePdf } from './services/pdfGenerator';

const initialCVData: CVData = {
  personal: {
    campus: 'Único', date: '', firstName: '', paternalLastName: '', maternalLastName: '',
    address: { street: '', number: '', details: '', colonia: '', municipality: '', city: '', state: '', zip: '' },
    phone: { home: '', errands: '', office: '', mobile: '' },
    email: '', birth: { place: '', date: '' },
    rfc: '', curp: '', civilStatus: '', nationality: '', immigrationDoc: '', imss: ''
  },
  family: {
    emergencyContact: { name: '', relationship: '', phone: '' }
  },
  academics: [],
  languages: [],
  courses: [],
  thesisDirected: { hasDirected: false, count: 0 },
  examJury: { hasParticipated: false, count: 0 },
  publications: [],
  associations: [],
  teachingHistory: [],
  laborHistory: [],
  totalTeachingExperience: 0,
  totalLaborExperience: 0,
  consent: true,
};


const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
    <h2 className="text-xl font-bold mb-4 border-b pb-2 text-gray-700">{title}</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>
  </div>
);

const InputField: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string, fullWidth?: boolean }> = ({ label, value, onChange, type = 'text', fullWidth = false }) => (
  <div className={fullWidth ? 'col-span-1 md:col-span-2 lg:col-span-3' : ''}>
    <label className="block text-sm font-medium text-gray-600">{label}</label>
    <input type={type} value={value} onChange={onChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
  </div>
);

const TextareaField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; fullWidth?: boolean }> = ({ label, value, onChange, fullWidth = false }) => (
    <div className={fullWidth ? 'col-span-1 md:col-span-2 lg:col-span-3' : ''}>
      <label className="block text-sm font-medium text-gray-600">{label}</label>
      <textarea value={value} onChange={onChange} rows={3} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
    </div>
);

const SelectField: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; children: React.ReactNode; }> = ({ label, value, onChange, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-600">{label}</label>
    <select value={value} onChange={onChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
      {children}
    </select>
  </div>
);

const CheckboxField: React.FC<{ label: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; className?: string; }> = ({ label, checked, onChange, className = '' }) => (
    <div className={`flex items-center ${className}`}>
        <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
        <label className="ml-2 block text-sm font-medium text-gray-700">{label}</label>
    </div>
);


const App: React.FC = () => {
    const [cvData, setCvData] = useState<CVData>(initialCVData);
    const [photo, setPhoto] = useState<string | null>(null);

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: currentYear - 1949 }, (_, i) => currentYear - i);
    const yearOptions = [<option key="" value="">Seleccionar año</option>, ...years.map(year => <option key={year} value={year}>{year}</option>)];


    const handleInputChange = useCallback((path: string, value: any) => {
        setCvData(prev => {
            const keys = path.split('.');
            let temp = JSON.parse(JSON.stringify(prev)); // Deep copy
            let current: any = temp;
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]];
            }
            current[keys[keys.length - 1]] = value;
            return temp;
        });
    }, []);

    useEffect(() => {
        const calculateTotalExperience = (history: (WorkHistoryItem | LaborHistoryItem)[]) => {
            let totalYears = 0;
            const currentYear = new Date().getFullYear();
    
            history.forEach(item => {
                const startYear = parseInt(item.periodFrom, 10);
                let endYear = parseInt(item.periodTo, 10);
                
                if (item.current || !item.periodTo || isNaN(endYear)) {
                    endYear = currentYear;
                }
    
                if (!isNaN(startYear) && !isNaN(endYear) && endYear >= startYear) {
                    totalYears += (endYear - startYear + 1);
                }
            });
            return totalYears;
        };
        
        const teachingYears = calculateTotalExperience(cvData.teachingHistory);
        const laborYears = calculateTotalExperience(cvData.laborHistory);
        
        if (cvData.totalTeachingExperience !== teachingYears || cvData.totalLaborExperience !== laborYears) {
             setCvData(prev => ({
                ...prev,
                totalTeachingExperience: teachingYears,
                totalLaborExperience: laborYears,
             }));
        }
    }, [cvData.teachingHistory, cvData.laborHistory]);


    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setPhoto(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    const addListItem = <T,>(listName: string, newItem: T) => {
        setCvData(prev => {
            const temp = JSON.parse(JSON.stringify(prev));
            const keys = listName.split('.');
            let current: any = temp;
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]];
            }
            const listKey = keys[keys.length - 1];
            const list = current[listKey] as any[];
            current[listKey] = [...list, newItem];
            return temp;
        });
    };
    
    const removeListItem = (listName: string, index: number) => {
        setCvData(prev => {
            const temp = JSON.parse(JSON.stringify(prev));
            const keys = listName.split('.');
            let current: any = temp;
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]];
            }
            const listKey = keys[keys.length - 1];
            const list = current[listKey] as any[];
            current[listKey] = list.filter((_, i) => i !== index);
            return temp;
        });
    };

    const handleListChange = (listName: string, index: number, field: string, value: any) => {
        setCvData(prev => {
            const temp = JSON.parse(JSON.stringify(prev));
            const keys = listName.split('.');
            let current: any = temp;
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]];
            }
            const listKey = keys[keys.length - 1];
            const list = current[listKey] as any[];
            list[index] = { ...list[index], [field]: value };
            return temp;
        });
    };
    
    const handleProgramTaughtChange = (teachingHistoryIndex: number, programIndex: number, value: string) => {
        setCvData(prev => {
           const newData = JSON.parse(JSON.stringify(prev));
           newData.teachingHistory[teachingHistoryIndex].programsTaught[programIndex] = value;
           return newData;
       });
   };
   
   const addProgramTaught = (teachingHistoryIndex: number) => {
       setCvData(prev => {
           const newData = JSON.parse(JSON.stringify(prev));
           newData.teachingHistory[teachingHistoryIndex].programsTaught.push('');
           return newData;
       });
   };
   
   const removeProgramTaught = (teachingHistoryIndex: number, programIndex: number) => {
        setCvData(prev => {
           const newData = JSON.parse(JSON.stringify(prev));
           newData.teachingHistory[teachingHistoryIndex].programsTaught.splice(programIndex, 1);
           return newData;
       });
   };

    const handlePdfGeneration = () => {
        generatePdf(cvData, photo);
    };

    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="text-center mb-8">
                <h2 className="text-2xl font-semibold text-gray-600">Centro Universitario Oriente de México</h2>
                <h1 className="text-4xl font-extrabold text-gray-800 mt-2">Curriculum Vitae Builder</h1>
                <p className="text-gray-500 mt-2">Fill in the fields below and generate your professional CV.</p>
            </header>

            <div className="mb-8 bg-white p-6 rounded-lg shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
                 <div className="flex-grow">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload Photograph</label>
                    <input type="file" accept="image/*" onChange={handlePhotoChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100"/>
                 </div>
                 {photo && <img src={photo} alt="Preview" className="w-24 h-32 object-cover rounded-md border-2 border-gray-200" />}
            </div>

            <Section title="Datos Generales">
                <InputField label="Campus" value={cvData.personal.campus} onChange={e => handleInputChange('personal.campus', e.target.value)} />
                <InputField label="Fecha de Expedición" type="date" value={cvData.personal.date} onChange={e => handleInputChange('personal.date', e.target.value)} />
                <InputField label="Nombre(s)" value={cvData.personal.firstName} onChange={e => handleInputChange('personal.firstName', e.target.value)} />
                <InputField label="Apellido Paterno" value={cvData.personal.paternalLastName} onChange={e => handleInputChange('personal.paternalLastName', e.target.value)} />
                <InputField label="Apellido Materno" value={cvData.personal.maternalLastName} onChange={e => handleInputChange('personal.maternalLastName', e.target.value)} />
                <InputField label="Calle" value={cvData.personal.address.street} onChange={e => handleInputChange('personal.address.street', e.target.value)} />
                <InputField label="Número" value={cvData.personal.address.number} onChange={e => handleInputChange('personal.address.number', e.target.value)} />
                <InputField label="Edif./Depto." value={cvData.personal.address.details} onChange={e => handleInputChange('personal.address.details', e.target.value)} />
                <InputField label="Colonia" value={cvData.personal.address.colonia} onChange={e => handleInputChange('personal.address.colonia', e.target.value)} />
                <InputField label="Municipio/Delegación" value={cvData.personal.address.municipality} onChange={e => handleInputChange('personal.address.municipality', e.target.value)} />
                <InputField label="Ciudad" value={cvData.personal.address.city} onChange={e => handleInputChange('personal.address.city', e.target.value)} />
                <InputField label="Estado" value={cvData.personal.address.state} onChange={e => handleInputChange('personal.address.state', e.target.value)} />
                <InputField label="C.P." value={cvData.personal.address.zip} onChange={e => handleInputChange('personal.address.zip', e.target.value)} />
                <InputField label="Tel. Casa" value={cvData.personal.phone.home} onChange={e => handleInputChange('personal.phone.home', e.target.value)} />
                <InputField label="Tel. Recados" value={cvData.personal.phone.errands} onChange={e => handleInputChange('personal.phone.errands', e.target.value)} />
                <InputField label="Tel. Oficina" value={cvData.personal.phone.office} onChange={e => handleInputChange('personal.phone.office', e.target.value)} />
                <InputField label="Celular" value={cvData.personal.phone.mobile} onChange={e => handleInputChange('personal.phone.mobile', e.target.value)} />
                <InputField label="Email" type="email" value={cvData.personal.email} onChange={e => handleInputChange('personal.email', e.target.value)} />
                <InputField label="Lugar de Nacimiento" value={cvData.personal.birth.place} onChange={e => handleInputChange('personal.birth.place', e.target.value)} />
                <InputField label="Fecha de Nacimiento" type="date" value={cvData.personal.birth.date} onChange={e => handleInputChange('personal.birth.date', e.target.value)} />
                <InputField label="RFC" value={cvData.personal.rfc} onChange={e => handleInputChange('personal.rfc', e.target.value)} />
                <InputField label="CURP" value={cvData.personal.curp} onChange={e => handleInputChange('personal.curp', e.target.value)} />
                <InputField label="Estado Civil" value={cvData.personal.civilStatus} onChange={e => handleInputChange('personal.civilStatus', e.target.value)} />
                <InputField label="Nacionalidad" value={cvData.personal.nationality} onChange={e => handleInputChange('personal.nationality', e.target.value)} />
                <InputField label="Doc. Migratorio" value={cvData.personal.immigrationDoc} onChange={e => handleInputChange('personal.immigrationDoc', e.target.value)} />
                <InputField label="Num. Afiliación IMSS" value={cvData.personal.imss} onChange={e => handleInputChange('personal.imss', e.target.value)} />
            </Section>

            <Section title="Datos Familiares">
                 <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-gray-50 p-4 rounded-lg border">
                    <h3 className="font-bold mb-2">Contacto de Emergencia</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <InputField label="Nombre" value={cvData.family.emergencyContact.name} onChange={e => handleInputChange('family.emergencyContact.name', e.target.value)} />
                        <InputField label="Parentesco" value={cvData.family.emergencyContact.relationship} onChange={e => handleInputChange('family.emergencyContact.relationship', e.target.value)} />
                        <InputField label="Teléfono" value={cvData.family.emergencyContact.phone} onChange={e => handleInputChange('family.emergencyContact.phone', e.target.value)} />
                    </div>
                </div>
            </Section>

            <Section title="Antecedentes Académicos">
                {cvData.academics.map((item, index) => (
                    <div key={index} className="col-span-1 md:col-span-2 lg:col-span-3 bg-gray-50 p-4 rounded-lg border relative">
                        <button onClick={() => removeListItem('academics', index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-xl">&times;</button>
                        <h3 className="font-bold mb-2">Antecedente Académico #{index + 1}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <InputField label="Nivel/Grado (Ej. Licenciatura)" value={item.level} onChange={e => handleListChange('academics', index, 'level', e.target.value)} />
                            <InputField label="Institución" value={item.institution} onChange={e => handleListChange('academics', index, 'institution', e.target.value)} />
                            <InputField label="Nombre de los Estudios" value={item.program} onChange={e => handleListChange('academics', index, 'program', e.target.value)} />
                            <SelectField label="Año de Término" value={item.completionYear} onChange={e => handleListChange('academics', index, 'completionYear', e.target.value)}>{yearOptions}</SelectField>
                            <InputField label="No. Cédula Profesional" value={item.cedula} onChange={e => handleListChange('academics', index, 'cedula', e.target.value)} />
                            <CheckboxField label="Tiene Título" checked={item.hasTitle} onChange={e => handleListChange('academics', index, 'hasTitle', e.target.checked)} className="col-span-1 pt-6" />
                        </div>
                    </div>
                ))}
                <div className="col-span-1 md:col-span-2 lg:col-span-3">
                    <button onClick={() => addListItem<AcademicRecord>('academics', { level: '', institution: '', program: '', completionYear: '', hasTitle: false, cedula: '' })} className="w-full bg-gray-200 text-gray-700 py-2 rounded-md hover:bg-gray-300 transition-colors">Añadir Antecedente Académico</button>
                </div>
            </Section>
            
            <Section title="Conocimientos y Actividades Adicionales">
                 <div className="col-span-1 md:col-span-2 lg:col-span-3">
                    <h3 className="font-bold mb-2 text-gray-600">Idiomas</h3>
                    {cvData.languages.map((lang, index) => (
                        <div key={index} className="flex items-center gap-2 mb-2 p-2 border rounded-md relative">
                             <InputField label={`Idioma ${index+1}`} value={lang.name} onChange={e => handleListChange('languages', index, 'name', e.target.value)} />
                             <InputField label="Porcentaje" type="number" value={lang.level} onChange={e => handleListChange('languages', index, 'level', parseInt(e.target.value) || 0)} />
                             <button onClick={() => removeListItem('languages', index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-xl">&times;</button>
                        </div>
                    ))}
                    <button onClick={() => addListItem<Language>('languages', { name: '', level: 0 })} className="w-full bg-gray-200 text-gray-700 py-2 rounded-md hover:bg-gray-300 transition-colors">Añadir Idioma</button>
                 </div>

                 <div className="col-span-1 md:col-span-2 lg:col-span-3">
                    <h3 className="font-bold mt-4 mb-2 text-gray-600">Cursos Impartidos</h3>
                    {cvData.courses.map((course, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg border mb-2 relative">
                             <button onClick={() => removeListItem('courses', index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-xl">&times;</button>
                            <InputField label="Nombre del Curso" value={course.name} onChange={e => handleListChange('courses', index, 'name', e.target.value)} />
                        </div>
                     ))}
                    <button onClick={() => addListItem<TaughtCourse>('courses', { name: '' })} className="w-full mt-2 bg-gray-200 text-gray-700 py-2 rounded-md hover:bg-gray-300 transition-colors">Añadir Curso</button>
                 </div>
                 <div className="col-span-1 md:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 mt-4">
                     <div>
                        <CheckboxField label="¿Ha dirigido tesis?" checked={cvData.thesisDirected.hasDirected} onChange={e => handleInputChange('thesisDirected.hasDirected', e.target.checked)} />
                        <InputField label="Cuántas" type="number" value={cvData.thesisDirected.count} onChange={e => handleInputChange('thesisDirected.count', parseInt(e.target.value) || 0)} />
                     </div>
                     <div>
                        <CheckboxField label="¿Ha participado como jurado?" checked={cvData.examJury.hasParticipated} onChange={e => handleInputChange('examJury.hasParticipated', e.target.checked)} />
                        <InputField label="Cuántos" type="number" value={cvData.examJury.count} onChange={e => handleInputChange('examJury.count', parseInt(e.target.value) || 0)} />
                    </div>
                 </div>
            </Section>

            <Section title="Trayectoria Docente">
                {cvData.teachingHistory.map((item, index) => (
                     <div key={index} className="col-span-1 md:col-span-2 lg:col-span-3 bg-gray-50 p-4 rounded-lg border relative">
                        <button onClick={() => removeListItem('teachingHistory', index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-xl">&times;</button>
                        <h3 className="font-bold mb-2">Experiencia Docente #{index + 1}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <InputField label="Institución" value={item.institution} onChange={e => handleListChange('teachingHistory', index, 'institution', e.target.value)} />
                            <InputField label="Horas por Semana" value={item.hours} onChange={e => handleListChange('teachingHistory', index, 'hours', e.target.value)} />
                            <InputField label="Domicilio" value={item.domicile} onChange={e => handleListChange('teachingHistory', index, 'domicile', e.target.value)} />
                            <InputField label="Teléfono" value={item.phone} onChange={e => handleListChange('teachingHistory', index, 'phone', e.target.value)} />
                            <SelectField label="Periodo (Desde)" value={item.periodFrom} onChange={e => handleListChange('teachingHistory', index, 'periodFrom', e.target.value)}>{yearOptions}</SelectField>
                            <SelectField label="Periodo (Hasta)" value={item.periodTo} onChange={e => handleListChange('teachingHistory', index, 'periodTo', e.target.value)}>{yearOptions}</SelectField>
                            <InputField label="Jefe Inmediato" value={item.immediateSuperior} onChange={e => handleListChange('teachingHistory', index, 'immediateSuperior', e.target.value)} />
                             <CheckboxField label="Vigente" checked={item.current} onChange={e => handleListChange('teachingHistory', index, 'current', e.target.checked)} className="pt-6"/>
                             <div className="col-span-1 md:col-span-2 lg:col-span-3">
                                <label className="block text-sm font-medium text-gray-600">Nivel Académico en donde impartió:</label>
                                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                                    <CheckboxField label="Básico" checked={item.academicLevels.basico} onChange={e => handleListChange('teachingHistory', index, 'academicLevels', {...item.academicLevels, basico: e.target.checked})} />
                                    <CheckboxField label="Medio Superior" checked={item.academicLevels.medioSuperior} onChange={e => handleListChange('teachingHistory', index, 'academicLevels', {...item.academicLevels, medioSuperior: e.target.checked})} />
                                    <CheckboxField label="Superior" checked={item.academicLevels.superior} onChange={e => handleListChange('teachingHistory', index, 'academicLevels', {...item.academicLevels, superior: e.target.checked})} />
                                    <CheckboxField label="Posgrado" checked={item.academicLevels.posgrado} onChange={e => handleListChange('teachingHistory', index, 'academicLevels', {...item.academicLevels, posgrado: e.target.checked})} />
                                </div>
                            </div>
                            {(item.academicLevels.superior || item.academicLevels.posgrado) && (
                                <div className="col-span-1 md:col-span-2 lg:col-span-3 mt-2 border-t pt-4">
                                    <h4 className="font-semibold mb-2 text-gray-600">Licenciaturas/Maestría/Doctorado/Especialidad impartidas</h4>
                                    {item.programsTaught.map((program, progIndex) => (
                                        <div key={progIndex} className="flex items-center gap-2 mb-2 relative pr-8">
                                            <div className="flex-grow">
                                                <InputField label={`Programa #${progIndex + 1}`} value={program} onChange={e => handleProgramTaughtChange(index, progIndex, e.target.value)} />
                                            </div>
                                            <button onClick={() => removeProgramTaught(index, progIndex)} className="absolute top-1/2 right-0 -translate-y-1/2 mt-2 text-red-500 hover:text-red-700 font-bold text-2xl">&times;</button>
                                        </div>
                                    ))}
                                    <button onClick={() => addProgramTaught(index)} className="w-full mt-2 bg-gray-200 text-gray-700 py-2 rounded-md hover:bg-gray-300 transition-colors text-sm">Añadir Programa</button>
                                </div>
                            )}
                            <TextareaField label="Asignaturas" value={item.assignments} onChange={e => handleListChange('teachingHistory', index, 'assignments', e.target.value)} fullWidth />
                            <InputField label="Motivo de Separación" value={item.separationReason} onChange={e => handleListChange('teachingHistory', index, 'separationReason', e.target.value)} fullWidth />
                        </div>
                    </div>
                ))}
                 <div className="col-span-1 md:col-span-2 lg:col-span-3">
                     <button onClick={() => addListItem<WorkHistoryItem>('teachingHistory', { institution: '', current: false, hours: '', domicile: '', colonia: '', delegacion: '', cp: '', phone: '', periodFrom: '', periodTo: '', immediateSuperior: '', separationReason: '', assignments: '', academicLevels: { basico: false, medioSuperior: false, superior: false, posgrado: false }, programsTaught: [] })} className="w-full bg-gray-200 text-gray-700 py-2 rounded-md hover:bg-gray-300 transition-colors">Añadir Experiencia Docente</button>
                 </div>
            </Section>

            <Section title="Trayectoria Laboral">
                {cvData.laborHistory.map((item, index) => (
                    <div key={index} className="col-span-1 md:col-span-2 lg:col-span-3 bg-gray-50 p-4 rounded-lg border relative">
                        <button onClick={() => removeListItem('laborHistory', index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-xl">&times;</button>
                        <h3 className="font-bold mb-2">Experiencia Laboral #{index + 1}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <InputField label="Empresa" value={item.company} onChange={e => handleListChange('laborHistory', index, 'company', e.target.value)} />
                            <InputField label="Domicilio" value={item.domicile} onChange={e => handleListChange('laborHistory', index, 'domicile', e.target.value)} />
                            <InputField label="Teléfono" value={item.phone} onChange={e => handleListChange('laborHistory', index, 'phone', e.target.value)} />
                            <InputField label="Puesto" value={item.position} onChange={e => handleListChange('laborHistory', index, 'position', e.target.value)} />
                            <InputField label="Sueldo Final" value={item.finalSalary} onChange={e => handleListChange('laborHistory', index, 'finalSalary', e.target.value)} />
                            <SelectField label="Periodo (Desde)" value={item.periodFrom} onChange={e => handleListChange('laborHistory', index, 'periodFrom', e.target.value)}>{yearOptions}</SelectField>
                            <SelectField label="Periodo (Hasta)" value={item.periodTo} onChange={e => handleListChange('laborHistory', index, 'periodTo', e.target.value)}>{yearOptions}</SelectField>
                            <InputField label="Jefe Inmediato" value={item.immediateSuperior} onChange={e => handleListChange('laborHistory', index, 'immediateSuperior', e.target.value)} />
                            <CheckboxField label="Vigente" checked={item.current} onChange={e => handleListChange('laborHistory', index, 'current', e.target.checked)} className="pt-6" />
                            <InputField label="Motivo de Separación" value={item.separationReason} onChange={e => handleListChange('laborHistory', index, 'separationReason', e.target.value)} fullWidth />
                         </div>
                    </div>
                ))}
                 <div className="col-span-1 md:col-span-2 lg:col-span-3">
                     <button onClick={() => addListItem<LaborHistoryItem>('laborHistory', { company: '', current: false, domicile: '', colonia: '', delegacion: '', cp: '', phone: '', position: '', finalSalary: '', periodFrom: '', periodTo: '', immediateSuperior: '', separationReason: '' })} className="w-full bg-gray-200 text-gray-700 py-2 rounded-md hover:bg-gray-300 transition-colors">Añadir Experiencia Laboral</button>
                 </div>
            </Section>

             <Section title="Finalizar">
                <div>
                    <label className="block text-sm font-medium text-gray-600">Total Años Exp. Docente (Calculado)</label>
                    <p className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm">{cvData.totalTeachingExperience}</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-600">Total Años Exp. Laboral (Calculado)</label>
                    <p className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm">{cvData.totalLaborExperience}</p>
                </div>
                <div className="col-span-1 md:col-span-2 lg:col-span-3">
                    <CheckboxField label="Manifiesto que los datos son reales y fidedignos y autorizo a la institución para solicitar informes." checked={cvData.consent} onChange={e => handleInputChange('consent', e.target.checked)} />
                </div>
             </Section>

            <div className="mt-8 flex justify-center">
                <button
                    onClick={handlePdfGeneration}
                    className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-indigo-700 transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-indigo-300"
                >
                    Generar PDF
                </button>
            </div>
        </div>
    );
};

export default App;