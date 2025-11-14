
export interface PersonalData {
  campus: string;
  date: string;
  firstName: string;
  paternalLastName: string;
  maternalLastName: string;
  address: {
    street: string;
    number: string;
    details: string;
    colonia: string;
    municipality: string;
    city: string;
    state: string;
    zip: string;
  };
  phone: {
    home: string;
    errands: string;
    office: string;
    mobile: string;
  };
  email: string;
  birth: {
    place: string;
    date: string;
  };
  rfc: string;
  curp: string;
  civilStatus: string;
  nationality: string;
  immigrationDoc: string;
  imss: string;
}

export interface FamilyData {
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface AcademicRecord {
  level: string;
  institution: string;
  program: string;
  completionYear: string;
  hasTitle: boolean;
  cedula: string;
}

export interface Language {
  name: string;
  level: number;
}

export interface TaughtCourse {
  name: string;
}

export interface AcademicLevel {
    basico: boolean;
    medioSuperior: boolean;
    superior: boolean;
    posgrado: boolean;
}

export interface WorkHistoryItem {
  institution: string;
  current: boolean;
  hours: string;
  domicile: string;
  colonia: string;
  delegacion: string;
  cp: string;
  phone: string;
  periodFrom: string;
  periodTo: string;
  immediateSuperior: string;
  separationReason: string;
  assignments: string;
  academicLevels: AcademicLevel;
  programsTaught: string[];
}

export interface LaborHistoryItem {
    company: string;
    current: boolean;
    domicile: string;
    colonia: string;
    delegacion: string;
    cp: string;
    phone: string;
    position: string;
    finalSalary: string;
    periodFrom: string;
    periodTo: string;
    immediateSuperior: string;
    separationReason: string;
}


export interface CVData {
  personal: PersonalData;
  family: FamilyData;
  academics: AcademicRecord[];
  languages: Language[];
  courses: TaughtCourse[];
  thesisDirected: {
    hasDirected: boolean;
    count: number;
  };
  examJury: {
    hasParticipated: boolean;
    count: number;
  };
  publications: string[];
  associations: { name: string; active: boolean }[];
  teachingHistory: WorkHistoryItem[];
  laborHistory: LaborHistoryItem[];
  totalTeachingExperience: number;
  totalLaborExperience: number;
  consent: boolean;
}