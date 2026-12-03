import React, { useCallback, useRef, useState } from 'react';
import {
  Compass,
  Crosshair,
  Footprints,
  RotateCcw,
  RotateCw,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { HudSnapshot3D } from '../game/engine3d/types';

export type VirtualMatchAction = 'pass' | 'through' | 'cross' | 'tackle' | 'switch' | 'skill';

interface VirtualJoystickProps {
  disabled?: boolean;
  onMove: (x: number, z: number) => void;
  onSprintChange: (active: boolean) => void;
  onSkillBurst: () => void;
}

export const VirtualJoystickCluster: React.FC<VirtualJoystickProps> = ({
  disabled = false,
  onMove,
  onSprintChange,
  onSkillBurst,
}) => {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [sprinting, setSprinting] = useState(false);

  const updateStickFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const base = baseRef.current;
      if (!base) return;
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;

      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR && dist > 0.001) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }

      if (knobRef.current) {
        knobRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }

      const normX = Math.max(-1, Math.min(1, dx / maxR));
      const normZ = Math.max(-1, Math.min(1, dy / maxR));
      onMove(normX, normZ);
    },
    [onMove]
  );

  const resetStick = useCallback(() => {
    pointerIdRef.current = null;
    setDragging(false);
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
    onMove(0, 0);
  }, [onMove]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    pointerIdRef.current = e.pointerId;
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without active capture
    }
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    resetStick();
  };

  return (
    <div dir="ltr" className="pp-touch-move pointer-events-auto flex items-end gap-1.5 sm:gap-2.5 select-none touch-none">
      {/* 360° Analog Movement Stick */}
      <div
        ref={baseRef}
        data-testid="virtual-joystick"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`pp-touch-stick relative w-[96px] h-[96px] sm:w-[126px] sm:h-[126px] rounded-full border-2 transition-colors cursor-grab active:cursor-grabbing ${
          dragging
            ? 'bg-[#0C2117]/94 border-emerald-400/80 shadow-[0_0_24px_rgba(16,185,129,0.28)]'
            : 'bg-[#08130D]/90 border-white/20 shadow-[0_6px_22px_rgba(0,0,0,0.55)]'
        }`}
      >
        {/* Subtle compass crosshair & directional markers */}
        <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-white/14" />
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 text-[9px] font-bold text-emerald-300/65">
          ▲
        </div>
        <div className="pointer-events-none absolute left-1/2 bottom-2 -translate-x-1/2 text-[9px] font-bold text-emerald-300/65">
          ▼
        </div>
        <div className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-emerald-300/65">
          ◀
        </div>
        <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-emerald-300/65">
          ▶
        </div>

        {/* Direct-DOM-updated analog thumb knob (zero React re-renders during drag) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            ref={knobRef}
            data-testid="virtual-joystick-knob"
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.65)] ${
              dragging
                ? 'bg-emerald-400 border-white text-[#04140B]'
                : 'bg-[#173626] border-emerald-400/75 text-emerald-200'
            }`}
            style={{ transform: 'translate3d(0px, 0px, 0)' }}
          >
            <Compass className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Sprint Hold + Skill Burst Mini Column */}
      <div className="flex flex-col gap-1.5 sm:gap-2 pb-0.5">
        <button
          type="button"
          tabIndex={-1}
          data-testid="btn-virtual-skill"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.blur();
            onSkillBurst();
          }}
          className="h-9 sm:h-10 px-2 sm:px-2.5 rounded-lg bg-[#0D2129]/95 hover:bg-sky-500/25 active:scale-95 border border-sky-400/45 text-sky-200 font-bold text-[10px] sm:text-[11px] flex items-center gap-1 shadow-[0_4px_14px_rgba(0,0,0,0.5)] cursor-pointer transition-transform"
          title="مراوغة سريعة (V)"
        >
          <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span dir="rtl" className="hidden sm:inline">مراوغة</span>
          <span className="font-mono-tabular text-[9px] text-sky-300/80">V</span>
        </button>

        <button
          type="button"
          tabIndex={-1}
          data-testid="btn-virtual-sprint"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.blur();
            setSprinting(true);
            onSprintChange(true);
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            setSprinting(false);
            onSprintChange(false);
          }}
          onPointerLeave={() => {
            if (sprinting) {
              setSprinting(false);
              onSprintChange(false);
            }
          }}
          onPointerCancel={() => {
            setSprinting(false);
            onSprintChange(false);
          }}
          className={`h-10 sm:h-11 px-2 sm:px-3 rounded-lg border font-extrabold text-[10px] sm:text-[11px] flex items-center gap-1 shadow-[0_4px_14px_rgba(0,0,0,0.5)] cursor-pointer transition-all ${
            sprinting
              ? 'bg-emerald-400 border-white text-[#04140B] scale-95'
              : 'bg-[#0C1D14]/95 border-emerald-400/45 text-emerald-100 hover:bg-[#143022]'
          }`}
          title="الركض السريع (Shift)"
        >
          <Zap className="w-3.5 h-3.5 shrink-0" />
          <span dir="rtl" className="hidden sm:inline">سرعة</span>
        </button>
      </div>
    </div>
  );
};

interface ActionPadProps {
  hud: HudSnapshot3D;
  onStartShoot: () => void;
  onReleaseShoot: () => void;
  onAction: (action: VirtualMatchAction) => void;
}

export const MatchActionButtonsPad: React.FC<ActionPadProps> = ({
  hud,
  onStartShoot,
  onReleaseShoot,
  onAction,
}) => {
  const [shootHeld, setShootHeld] = useState(false);
  const attacking = Boolean(hud.userHasPossession || hud.controlledIsCarrier);

  const fireAction = (action: VirtualMatchAction) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.blur();
    onAction(action);
  };

  return (
    <div dir="ltr" className="pp-touch-actions pointer-events-auto flex flex-col items-end gap-1.5 select-none touch-none">
      {/* Pass Target Lock Indicator Chip */}
      {attacking && hud.passTargetNumber ? (
        <div
          dir="rtl"
          data-testid="pass-target-chip"
          className="px-2.5 py-0.5 rounded bg-[#0A1E29]/95 border border-sky-400/45 text-[10px] font-bold text-sky-200 flex items-center gap-1.5 shadow"
        >
          <Crosshair className="w-3 h-3 text-sky-400" />
          <span>هدف التمرير:</span>
          <span className="font-mono-tabular text-white">#{hud.passTargetNumber}</span>
          <span className="truncate max-w-[92px] text-sky-100">{hud.passTargetName}</span>
        </div>
      ) : (
        <div
          dir="rtl"
          className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
            attacking
              ? 'bg-[#091D14]/90 border-emerald-400/35 text-emerald-300'
              : 'bg-[#220E14]/90 border-rose-400/35 text-rose-300'
          }`}
        >
          {attacking ? 'وضع الهجوم · تحكم بالكرة' : 'وضع الدفاع · ضغط وافتكاك'}
        </div>
      )}

      {/* Ergonomic Football Action Diamond */}
      <div className="grid grid-cols-3 grid-rows-2 gap-1.5 sm:gap-2 items-center justify-items-center">
        {/* Top-Left: Through Ball (Attack) / Switch Player (Defense) */}
        <button
          type="button"
          tabIndex={-1}
          data-testid="btn-virtual-through"
          onPointerDown={fireAction(attacking ? 'through' : 'switch')}
          className="w-[54px] h-[44px] sm:w-[68px] sm:h-[52px] rounded-xl bg-[#0B1D26]/95 hover:bg-sky-500/25 active:scale-95 border border-sky-400/50 text-sky-100 flex flex-col items-center justify-center shadow-[0_5px_16px_rgba(0,0,0,0.55)] cursor-pointer transition-transform"
        >
          <span dir="rtl" className="text-[10px] sm:text-[11px] font-extrabold leading-tight">
            {attacking ? 'بينية' : 'تبديل'}
          </span>
          <span className="font-mono-tabular text-[8px] sm:text-[9px] text-sky-300/80">
            {attacking ? 'R' : 'Q'}
          </span>
        </button>

        {/* Top-Center: Cross (Attack) / Tackle (Defense) */}
        <button
          type="button"
          tabIndex={-1}
          data-testid="btn-virtual-cross"
          onPointerDown={fireAction(attacking ? 'cross' : 'tackle')}
          className="w-[54px] h-[44px] sm:w-[68px] sm:h-[52px] rounded-xl bg-[#1C1A0B]/95 hover:bg-amber-400/25 active:scale-95 border border-amber-400/50 text-amber-100 flex flex-col items-center justify-center shadow-[0_5px_16px_rgba(0,0,0,0.55)] cursor-pointer transition-transform"
        >
          <span dir="rtl" className="text-[10px] sm:text-[11px] font-extrabold leading-tight">
            {attacking ? 'عرضية' : 'انزلاق'}
          </span>
          <span className="font-mono-tabular text-[8px] sm:text-[9px] text-amber-300/80">
            {attacking ? 'C' : 'X'}
          </span>
        </button>

        {/* Top-Right: Switch Player quick chip */}
        <button
          type="button"
          tabIndex={-1}
          data-testid="btn-virtual-switch"
          onPointerDown={fireAction('switch')}
          className="w-[52px] h-[44px] sm:w-[64px] sm:h-[52px] rounded-xl bg-[#111C17]/95 hover:bg-white/15 active:scale-95 border border-white/25 text-white/90 flex flex-col items-center justify-center shadow-[0_5px_16px_rgba(0,0,0,0.55)] cursor-pointer transition-transform"
          title="تبديل اللاعب (Q)"
        >
          <Users className="w-3.5 h-3.5 text-emerald-300 mb-0.5" />
          <span className="font-mono-tabular text-[8px] sm:text-[9px] font-bold text-white/80">Q</span>
        </button>

        {/* Bottom-Left: Pass (Attack) / Press & Call Pass (Defense) */}
        <button
          type="button"
          tabIndex={-1}
          data-testid="btn-virtual-pass"
          onPointerDown={fireAction('pass')}
          className="w-[56px] h-[50px] sm:w-[74px] sm:h-[60px] rounded-2xl bg-[#0D2A1C]/95 hover:bg-emerald-500/30 active:scale-95 border-2 border-emerald-400/70 text-emerald-100 flex flex-col items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.58)] cursor-pointer transition-transform"
        >
          <Footprints className="w-3.5 h-3.5 text-emerald-300 mb-0.5" />
          <span dir="rtl" className="text-[11px] sm:text-xs font-extrabold leading-none">
            {attacking ? 'تمرير' : 'ضغط'}
          </span>
          <span className="font-mono-tabular text-[8px] sm:text-[9px] text-emerald-300/80 mt-0.5">E</span>
        </button>

        {/* Bottom-Center + Right (Span 2): Primary Hold-to-Charge SHOOT / TACKLE */}
        {attacking ? (
          <button
            type="button"
            tabIndex={-1}
            data-testid="btn-virtual-shoot"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.blur();
              setShootHeld(true);
              onStartShoot();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              setShootHeld(false);
              onReleaseShoot();
            }}
            onPointerLeave={() => {
              if (shootHeld) {
                setShootHeld(false);
                onReleaseShoot();
              }
            }}
            onPointerCancel={() => {
              if (shootHeld) {
                setShootHeld(false);
                onReleaseShoot();
              }
            }}
            className={`col-span-2 w-full h-[50px] sm:h-[60px] rounded-2xl border-2 font-extrabold flex flex-col items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.6)] cursor-pointer transition-all ${
              shootHeld
                ? 'bg-amber-400 border-white text-[#08100B] scale-95 shadow-[0_0_24px_rgba(250,204,21,0.55)]'
                : 'bg-[#2C1808]/95 hover:bg-amber-500/30 border-amber-400/85 text-amber-100'
            }`}
          >
            <span dir="rtl" className="text-xs sm:text-sm font-black leading-none">
              {shootHeld ? 'جارٍ الشحن...' : 'تسديد'}
            </span>
            <span className="text-[8px] sm:text-[9px] font-semibold opacity-80 mt-0.5">
              {shootHeld ? 'أفلت للتسديد' : 'اضغط للشحن · Space'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            tabIndex={-1}
            data-testid="btn-virtual-tackle"
            onPointerDown={fireAction('tackle')}
            className="col-span-2 w-full h-[50px] sm:h-[60px] rounded-2xl bg-[#2E0E17]/95 hover:bg-rose-500/30 active:scale-95 border-2 border-rose-400/80 text-rose-100 font-extrabold flex flex-col items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.6)] cursor-pointer transition-transform"
          >
            <span dir="rtl" className="text-xs sm:text-sm font-black leading-none flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-300" />
              افتكاك
            </span>
            <span className="font-mono-tabular text-[8px] sm:text-[9px] text-rose-200/80 mt-0.5">
              X / Space
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

interface Navigator3DRadarProps {
  hud: HudSnapshot3D;
  minimapCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onMinimapClick: (normX: number, normZ: number) => void;
  onNudgeCamera: (orbitDeltaDeg: number, zoomDelta: number) => void;
  onResetCamera: () => void;
  onClearWaypoint: () => void;
}

export const Navigator3DRadarPanel: React.FC<Navigator3DRadarProps> = ({
  hud,
  minimapCanvasRef,
  onMinimapClick,
  onNudgeCamera,
  onResetCamera,
  onClearWaypoint,
}) => {
  const orbitDeg = hud.cameraOrbitDeg ?? 0;
  const zoom = hud.cameraZoom ?? 1;
  const isCustomNav = orbitDeg !== 0 || Math.abs(zoom - 1) > 0.02 || Boolean(hud.hasWaypoint);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const normZ = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    onMinimapClick(normX, normZ);
  };

  const navClick = (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.blur();
    fn();
  };

  return (
    <div
      dir="ltr"
      data-testid="navigator-3d-panel"
      className="pointer-events-auto rounded-lg overflow-hidden border border-white/20 bg-[#08150E]/94 shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
    >
      {/* Interactive Click-to-Navigate 3D Tactical Radar */}
      <div className="relative">
        <canvas
          ref={minimapCanvasRef}
          width={176}
          height={104}
          data-testid="minimap-canvas"
          onPointerDown={handleCanvasPointerDown}
          title="انقر على الملعب لتوجيه اللاعب أو التركيز ثلاثي الأبعاد"
          className="block w-full h-[88px] sm:w-[176px] sm:h-[104px] cursor-crosshair"
        />
        {hud.hasWaypoint && (
          <button
            type="button"
            tabIndex={-1}
            data-testid="btn-clear-waypoint"
            onClick={navClick(onClearWaypoint)}
            className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-emerald-500 text-[#04140B] text-[9px] font-extrabold flex items-center gap-0.5 cursor-pointer shadow"
            title="إلغاء نقطة التوجيه"
          >
            <X className="w-2.5 h-2.5" />
            <span dir="rtl">مسار</span>
          </button>
        )}
      </div>

      {/* 3D Camera & Pitch Navigator Strip */}
      <div className="flex items-center justify-between gap-0.5 px-1.5 py-1 bg-[#06100B] border-t border-white/12">
        <button
          type="button"
          tabIndex={-1}
          data-testid="nav-orbit-left"
          onClick={navClick(() => onNudgeCamera(-15, 0))}
          className="w-6 h-6 rounded bg-[#112319] hover:bg-emerald-500/25 border border-white/12 text-white/85 flex items-center justify-center cursor-pointer"
          title="تدوير الكاميرا يساراً ( [ )"
        >
          <RotateCcw className="w-3 h-3" />
        </button>

        <button
          type="button"
          tabIndex={-1}
          data-testid="nav-zoom-in"
          onClick={navClick(() => onNudgeCamera(0, -0.1))}
          className="w-6 h-6 rounded bg-[#112319] hover:bg-emerald-500/25 border border-white/12 text-white/85 flex items-center justify-center cursor-pointer"
          title="تقريب الكاميرا ( + )"
        >
          <ZoomIn className="w-3 h-3" />
        </button>

        <button
          type="button"
          tabIndex={-1}
          data-testid="nav-reset"
          onClick={navClick(onResetCamera)}
          className={`h-6 px-1.5 rounded border font-mono-tabular text-[9px] font-bold flex items-center gap-1 cursor-pointer ${
            isCustomNav
              ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
              : 'bg-[#112319] border-white/12 text-white/75 hover:text-white'
          }`}
          title="إعادة ضبط الملاحة ثلاثية الأبعاد (Home)"
        >
          <span>{orbitDeg > 0 ? `+${orbitDeg}°` : `${orbitDeg}°`}</span>
          <span className="opacity-50">·</span>
          <span>{(1 / Math.max(0.5, zoom)).toFixed(1)}x</span>
        </button>

        <button
          type="button"
          tabIndex={-1}
          data-testid="nav-zoom-out"
          onClick={navClick(() => onNudgeCamera(0, 0.1))}
          className="w-6 h-6 rounded bg-[#112319] hover:bg-emerald-500/25 border border-white/12 text-white/85 flex items-center justify-center cursor-pointer"
          title="إبعاد الكاميرا ( - )"
        >
          <ZoomOut className="w-3 h-3" />
        </button>

        <button
          type="button"
          tabIndex={-1}
          data-testid="nav-orbit-right"
          onClick={navClick(() => onNudgeCamera(15, 0))}
          className="w-6 h-6 rounded bg-[#112319] hover:bg-emerald-500/25 border border-white/12 text-white/85 flex items-center justify-center cursor-pointer"
          title="تدوير الكاميرا يميناً ( ] )"
        >
          <RotateCw className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
