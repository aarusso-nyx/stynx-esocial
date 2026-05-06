import type { S2190PreliminaryAdmissionDto } from '@esocial/contracts';

import { assertHardenedXml } from '../../xml/security.js';
import {
  type BuilderContext,
  type BuilderMetadata,
  type BuiltXml,
  builtXml,
  cpf,
  eventId,
  ideEmpregadorXml,
  ideEvento,
  validateRequired,
  withFinalNewline,
  xmlEscape,
} from '../common.js';

export const S2190_METADATA: BuilderMetadata = {
  eventCode: 'S-2190',
  leiauteVersion: 'S-1.3',
  xmlRoot: 'eSocial',
  eventElement: 'evtAdmPrelim',
  namespace: 'http://www.esocial.gov.br/schema/evt/evtAdmPrelim/v_S_01_03_00',
  xsdBinding: 'packages/domain/src/xml/xsd/bundle/evtAdmPrelim.xsd',
  tableVersionDependencies: ['S-1000'],
};

/**
 * S-2190 — Registro Preliminar de Trabalhador.
 *
 * Builds an unsigned XML string that validates against evtAdmPrelim.xsd (S-1.3).
 * Output is deterministic for the same input — no timestamps or random values.
 *
 * Required DTO fields: tenantId, sourceEventId, employerCnpj, cpf, birthDate,
 * admissionDate, matricula, categoryCode.
 */
export function buildS2190(
  dto: S2190PreliminaryAdmissionDto,
  ctx: BuilderContext = {},
): BuiltXml {
  validateRequired(dto as unknown as Record<string, unknown>, [
    'tenantId',
    'sourceEventId',
    'employerCnpj',
    'cpf',
    'birthDate',
    'admissionDate',
    'matricula',
    'categoryCode',
  ]);

  const id = eventId('S-2190', dto.tenantId, dto.sourceEventId);

  const xml = withFinalNewline(`<?xml version="1.0" encoding="UTF-8"?>
<eSocial xmlns="${S2190_METADATA.namespace}">
  <evtAdmPrelim Id="${id}">
    ${ideEvento(ctx, { includeRetification: true })}
    ${ideEmpregadorXml(dto.employerCnpj)}
    <infoRegPrelim>
      <cpfTrab>${cpf(dto.cpf)}</cpfTrab>
      <dtNascto>${xmlEscape(dto.birthDate)}</dtNascto>
      <dtAdm>${xmlEscape(dto.admissionDate)}</dtAdm>
      <matricula>${xmlEscape(dto.matricula).slice(0, 30)}</matricula>
      <codCateg>${xmlEscape(dto.categoryCode)}</codCateg>
    </infoRegPrelim>
  </evtAdmPrelim>
</eSocial>`);

  assertHardenedXml(xml);

  return builtXml(xml, S2190_METADATA, [id]);
}
