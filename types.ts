export interface Docente {
    nome: string;
    cognome: string;
}

export interface Appello {
    idAppello: string;
    dataStr: string;
    ora: string;
    prova: string;
    provaEng?: string;
    docente: Docente;
    nomeAppello: string;
    aperturaStr: string;
    chiusuraStr: string;
    tipoAppello: string;
    tipoAppelloEng?: string;
    descrCor?: string;
    descrCorEng?: string;
}

export interface Subject {
    codIns: string;
    descrIns: string;
    descrInsEng?: string;
    appelli: Appello[];
}

export interface ColorInfo {
    bg: string;
    text: string;
    border: string;
}

export interface CalendarEvent {
    subjectName: string;
    exam: Appello;
    color: ColorInfo;
}