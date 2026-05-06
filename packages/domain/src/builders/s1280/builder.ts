import type { S1280PeriodicComplementaryInfoDto } from '@esocial/contracts';

import { assertHardenedXml } from '../../xml/security.js';
import {
  type BuilderContext,
  type BuilderMetadata,
  type BuiltXml,
  builtXml,
  eventId,
  ideEmpregadorXml,
  ideEvento,
  validateRequired,
  withFinalNewline,
  xmlEscape,
} from '../common.js';

export const S1280_METADATA: BuilderMetadata = {
  eventCode: 'S-1280',
  leiauteVersion: 'S-1.3',
  xmlRoot: 'eSocial',
  eventElement: 'evtInfoComplPer',
  namespace: 'http://www.esocial.gov.br/schema/evt/evtInfoComplPer/v_S_01_03_00',
  xsdBinding: 'packages/domain/src/xml/xsd/bundle/evtInfoComplPer.xsd',
  tableVersionDependencies: ['S-1000'],
};

/**
 * S-1280 — Informações Complementares aos Eventos Periódicos.
 *
 * Builds an unsigned XML string that validates against evtInfoComplPer.xsd (S-1.3).
 * Output is deterministic for the same input — no timestamps or random values.
 *
 * Required DTO fields: tenantId, sourceEventId, employerCnpj, competence.
 * All section groups (substPatr, substPatrOpPort, ativConcom, percTransf11096) are optional.
 */
export function buildS1280(
  dto: S1280PeriodicComplementaryInfoDto,
  ctx: BuilderContext = {},
): BuiltXml {
  validateRequired(dto as unknown as Record<string, unknown>, [
    'tenantId',
    'sourceEventId',
    'employerCnpj',
    'competence',
  ]);

  const id = eventId('S-1280', dto.tenantId, dto.sourceEventId);

  const infoSubstPatrXml = buildInfoSubstPatrXml(dto);
  const infoSubstPatrOpPortXml = buildInfoSubstPatrOpPortXml(dto);
  const infoAtivConcomXml = buildInfoAtivConcomXml(dto);
  const infoPercTransf11096Xml = buildInfoPercTransf11096Xml(dto);

  const xml = withFinalNewline(`<?xml version="1.0" encoding="UTF-8"?>
<eSocial xmlns="${S1280_METADATA.namespace}">
  <evtInfoComplPer Id="${id}">
    ${ideEvento(ctx, { includeRetification: true, includePeriod: dto.competence })}
    ${ideEmpregadorXml(dto.employerCnpj)}${infoSubstPatrXml}${infoSubstPatrOpPortXml}${infoAtivConcomXml}${infoPercTransf11096Xml}
  </evtInfoComplPer>
</eSocial>`);

  assertHardenedXml(xml);

  return builtXml(xml, S1280_METADATA, [id]);
}

function buildInfoSubstPatrXml(dto: S1280PeriodicComplementaryInfoDto): string {
  if (!dto.substPatr) return '';
  const { indSubstPatr, percRedContrib } = dto.substPatr;
  return `
    <infoSubstPatr>
      <indSubstPatr>${xmlEscape(indSubstPatr)}</indSubstPatr>
      <percRedContrib>${formatPercentual(percRedContrib)}</percRedContrib>
    </infoSubstPatr>`;
}

function buildInfoSubstPatrOpPortXml(dto: S1280PeriodicComplementaryInfoDto): string {
  if (!dto.substPatrOpPort || dto.substPatrOpPort.length === 0) return '';
  return dto.substPatrOpPort
    .map(
      (codLotacao) =>
        `
    <infoSubstPatrOpPort>
      <codLotacao>${xmlEscape(codLotacao)}</codLotacao>
    </infoSubstPatrOpPort>`,
    )
    .join('');
}

function buildInfoAtivConcomXml(dto: S1280PeriodicComplementaryInfoDto): string {
  if (!dto.ativConcom) return '';
  const { fatorMes, fator13 } = dto.ativConcom;
  return `
    <infoAtivConcom>
      <fatorMes>${formatPercentual(fatorMes)}</fatorMes>
      <fator13>${formatPercentual(fator13)}</fator13>
    </infoAtivConcom>`;
}

function buildInfoPercTransf11096Xml(dto: S1280PeriodicComplementaryInfoDto): string {
  if (!dto.percTransf11096) return '';
  return `
    <infoPercTransf11096>
      <percTransf>${xmlEscape(dto.percTransf11096)}</percTransf>
    </infoPercTransf11096>`;
}

/**
 * Formats a number as TS_percentual: decimal 0–100 with up to 2 decimal digits.
 * Trailing zeros are dropped to keep output minimal (e.g. 0 → "0.00", 50.5 → "50.50").
 */
function formatPercentual(value: number): string {
  return value.toFixed(2);
}
