import type {
  EsocialEmployerIdentityDto,
  EsocialSourceDtoBase,
} from './common.js';

/**
 * S-2190 — Registro Preliminar de Trabalhador (evtAdmPrelim).
 *
 * XSD confirmed: packages/domain/src/xml/xsd/bundle/evtAdmPrelim.xsd
 * Builder promoted in Round 8 E1.
 */
export type S2190PreliminaryAdmissionDto = EsocialSourceDtoBase<'S-2190'> &
  EsocialEmployerIdentityDto &
  Readonly<{
    cpf: string; // worker CPF — PII: high
    birthDate: string; // YYYY-MM-DD — required by evtAdmPrelim/infoRegPrelim/dtNascto
    admissionDate: string; // YYYY-MM-DD
    matricula: string; // worker registration code — evtAdmPrelim/infoRegPrelim/matricula
    categoryCode: string;
    jobTitle: string;
    lotationCode?: string;
    workScheduleCode?: string;
  }>;
