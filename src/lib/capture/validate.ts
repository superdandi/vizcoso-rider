import type { Rider } from "@/types/rider";

export type ValidationLevel = "warn" | "error";
export interface ValidationIssue {
  level: ValidationLevel;
  message: string;
  channelId?: string;
  instrumentId?: string;
}

export function validateRider(rider: Rider): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const instIds = new Set(rider.lineup.flatMap((m) => m.instruments.map((i) => i.id)));
  const channelsByInst = new Map<string, number>();
  const seenChannelNums = new Map<number, number>();

  for (const ch of rider.inputList) {
    if (ch.instrumentId) channelsByInst.set(ch.instrumentId, (channelsByInst.get(ch.instrumentId) || 0) + 1);
    const n = Number(ch.channel);
    if (Number.isFinite(n)) seenChannelNums.set(n, (seenChannelNums.get(n) || 0) + 1);

    // orphan
    if (ch.instrumentId && !instIds.has(ch.instrumentId)) {
      issues.push({ level: "warn", message: `Canal #${ch.channel} ("${ch.source}") está huérfano: el instrumento ya no existe en el lineup.`, channelId: ch.id, instrumentId: ch.instrumentId });
    }

    const text = `${ch.mic} ${ch.notes} ${ch.source}`.toLowerCase();
    const looksCondenser = /condens|c414|c451|km184|sm81|at2020|at4041|nt5|c1000|e614|p170|beta98h/.test(text);
    const needsPhantom = looksCondenser || ch.diType === "activa" || /\+48|phantom/.test(text);
    if (needsPhantom && !ch.phantom) {
      issues.push({ level: "warn", message: `Canal #${ch.channel} ("${ch.source}") parece requerir +48V (condensador/DI activa) pero phantom está desactivado.`, channelId: ch.id });
    }
    if (ch.lineType === "di" && ch.diType === "activa" && !ch.phantom) {
      issues.push({ level: "warn", message: `Canal #${ch.channel} ("${ch.source}") es DI activa: debe tener +48V.`, channelId: ch.id });
    }
    if (ch.stand === "a_definir" && ch.lineType === "mic") {
      issues.push({ level: "warn", message: `Canal #${ch.channel} ("${ch.source}") no tiene tipo de atril definido.`, channelId: ch.id });
    }
  }

  for (const [num, count] of seenChannelNums) {
    if (count > 1) issues.push({ level: "warn", message: `El número de canal ${num} está duplicado (${count} filas). Usa "Renumerar (orden consola)".` });
  }

  // instruments with no channels
  for (const m of rider.lineup) {
    for (const ins of m.instruments) {
      const count = channelsByInst.get(ins.id) || 0;
      if (count === 0) {
        issues.push({ level: "warn", message: `"${m.name || 'Integrante'} / ${ins.role}" no tiene canales en el input list. Usa "Sincronizar desde lineup".`, instrumentId: ins.id });
      }
      const cfg = (ins.config || {}) as Record<string, any>;
      const cap = String(cfg.capture || "");
      if ((cap === "amp_and_di" || cap === "wet_dry" || cap === "di_y_mic" || cap === "amp_stereo" || cap === "di_stereo" || cap === "teclado_stereo" || cap === "dj_stereo" || cap === "perc_stereo") && count === 1) {
        issues.push({ level: "warn", message: `"${m.name || 'Integrante'} / ${ins.role}" usa captura "${cap}" pero tiene solo 1 canal (deberían ser 2+). Sincroniza/regenera.`, instrumentId: ins.id });
      }
      if (cap === "wet_dry_wet" && count < 3) {
        issues.push({ level: "warn", message: `"${m.name || 'Integrante'} / ${ins.role}" usa wet/dry/wet pero tiene ${count} canal(es) (deberían ser 3).`, instrumentId: ins.id });
      }
      const pickup = String(cfg.pickup || "").toLowerCase();
      if ((pickup.includes("pasiv") || pickup.includes("piezo")) && (cap === "di_activa" || cap === "di_y_mic" || cap === "amp_and_di" || cap === "di_mono")) {
        // check DI active + phantom present
        const diCh = rider.inputList.find((ch) => ch.instrumentId === ins.id && (ch.lineType === "di" || /di\b/i.test(ch.source)));
        if (diCh && (!diCh.phantom || diCh.diType !== "activa")) {
          issues.push({ level: "warn", message: `"${m.name || 'Integrante'} / ${ins.role}" tiene pickup pasivo/piezo: la DI debe ser ACTIVA y con +48V.`, instrumentId: ins.id, channelId: diCh.id });
        }
      }
    }
  }

  return issues;
}

export function riderStats(rider: Rider) {
  const channels = rider.inputList.length;
  const phantom = rider.inputList.filter((c) => c.phantom).length;
  const di = rider.inputList.filter((c) => c.lineType === "di" || c.diType === "activa" || c.diType === "pasiva").length;
  const monitors = rider.monitors.length;
  return { channels, phantom, di, monitors };
}
