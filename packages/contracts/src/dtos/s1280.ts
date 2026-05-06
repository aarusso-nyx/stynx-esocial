import type {
  EsocialEmployerIdentityDto,
  EsocialSourceDtoBase,
} from './common.js';

/**
 * S-1280 — Informações Complementares aos Eventos Periódicos (evtInfoComplPer).
 *
 * XSD confirmed: packages/domain/src/xml/xsd/bundle/evtInfoComplPer.xsd
 * Builder status: Promoted in Round 8 E3.
 */
export type S1280PeriodicComplementaryInfoDto = EsocialSourceDtoBase<'S-1280'> &
  EsocialEmployerIdentityDto &
  Readonly<{
    competence: string; // YYYY-MM

    /**
     * infoSubstPatr — Inf. complementares para empresas enquadradas nos
     * arts. 7º a 9º da Lei 12.546/2011. Omit when not applicable.
     */
    substPatr?: Readonly<{
      /** indSubstPatr: 1 = integralmente substituída; 2 = parcialmente substituída. */
      indSubstPatr: '1' | '2';
      /**
       * percRedContrib — percentual não substituído (decimal 0–100, 2 decimal places).
       * Must be 0 when indSubstPatr = '1'.
       */
      percRedContrib: number;
    }>;

    /**
     * infoSubstPatrOpPort — Substituição prevista na Lei 12.546/2011 para OGMO.
     * Only for classTrib = 09 in S-1000. List of tax-lotation codes.
     */
    substPatrOpPort?: readonly string[];

    /**
     * infoAtivConcom — Simples Nacional concurrent-activities group.
     * Only for classTrib = 03 in S-1000.
     */
    ativConcom?: Readonly<{
      /** fatorMes — factor for monthly payroll contribution (decimal 0–100, 2 decimal places). */
      fatorMes: number;
      /** fator13 — factor for 13th salary contribution (decimal 0–100, 2 decimal places). */
      fator13: number;
    }>;

    /**
     * infoPercTransf11096 — Transformação de entidade beneficente em empresa de fins lucrativos.
     * Only when dtTrans11096 is set in S-1000.
     * percTransf is an enum byte: 1=0.2, 2=0.4, 3=0.6, 4=0.8, 5=1.0.
     */
    percTransf11096?: '1' | '2' | '3' | '4' | '5';
  }>;
