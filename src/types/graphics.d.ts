declare module '*graphics/umigwan1938.mjs' {
  export interface GeometryPart {
    id: string;
    center: [number, number, number];
    size: [number, number, number];
    material: string;
    shape?: 'box' | 'cylinder';
    axis?: 'x' | 'y' | 'z';
    radius?: number;
    length?: number;
  }

  export interface UmigwanModel {
    id: string;
    parts: GeometryPart[];
    documentedEarlierStoreys: number;
    periodName: string;
    dimensionsStatus: string;
    sourceIds: string[];
  }

  export function buildUmigwan1938(): UmigwanModel;
}

declare module '*graphics/hwashin.mjs' {
  import type { GeometryPart } from '*graphics/umigwan1938.mjs';

  export interface HwashinModel {
    id: string;
    year: number;
    verifiedFloors: number;
    wingFloors?: number;
    dimensionsStatus: string;
    parts: GeometryPart[];
    sign: { ko: string; en: string; status: string };
    collision: { center: [number, number, number]; size: [number, number, number] };
    collisionBoxes?: Array<{ center: [number, number, number]; size: [number, number, number] }>;
    notes: string;
  }

  export function buildHwashin(opts?: {
    width?: number;
    depth?: number;
    floorHeight?: number;
    origin?: [number, number, number];
  }): HwashinModel;

  export function buildHwashinComplex(opts?: {
    width?: number;
    depth?: number;
    floorHeight?: number;
    wingWidth?: number;
    wingDepth?: number;
  }): HwashinModel;
}

declare module '*graphics/danseongsa1938.mjs' {
  import type { GeometryPart } from '*graphics/umigwan1938.mjs';

  export interface DanseongsaModel {
    id: string;
    parts: GeometryPart[];
    documentedEarlierStoreys: number;
    periodName: string;
    dimensionsStatus: string;
    sourceIds: string[];
  }

  export function buildDanseongsa1938(): DanseongsaModel;
}

declare module '*graphics/bosingak.mjs' {
  import type { GeometryPart } from '*graphics/umigwan1938.mjs';

  export interface BosingakPartsModel {
    id: string;
    parts: GeometryPart[];
    verified: { storeys: number; frontBays: number; sideBays: number; roof: string };
    dimensionsStatus: string;
  }

  export function bosingakParts(): BosingakPartsModel;
}

declare module '*graphics/tram381.mjs' {
  import type { GeometryPart } from '*graphics/umigwan1938.mjs';

  export interface Tram381Model {
    id: string;
    parts: GeometryPart[];
    referenceDimensions: [number, number, number];
    sideDoors: number;
    verifiedRoute: null | string;
    notes: string;
  }

  export function buildTram381(): Tram381Model;
}

declare module '*graphics/tram-rails.mjs' {
  export interface RailSegment {
    a: [number, number, number];
    b: [number, number, number];
  }

  export interface TramPose {
    position: [number, number, number];
    yaw: number;
    pitch: number;
    distance: number;
    reverse: boolean;
  }

  export interface TramMotionController {
    total: number;
    inset: number;
    pose(seconds: number, speed?: number): TramPose;
  }

  export function sampleTramPath(path: Array<[number, number]>, step?: number): Array<[number, number]>;
  export function railSegments(
    path: Array<[number, number]>,
    height: (x: number, z: number) => number,
    step?: number,
  ): RailSegment[];
  export function createTramMotion(
    path: Array<[number, number]>,
    height: (x: number, z: number) => number,
  ): TramMotionController;
}

declare module '*graphics/tapgol-pavilion.mjs' {
  import type * as THREE from 'three';

  export function buildTapgolPavilion(T: typeof THREE): THREE.Group;
}

