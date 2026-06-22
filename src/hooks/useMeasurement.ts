import { useCallback, useEffect } from 'react';
import type { Measurement, MeasurementType, Atom } from '@/types';
import { useMoleculeStore } from '@/stores/moleculeStore';
import { useUIStore } from '@/stores/uiStore';
import {
  distanceBetweenAtoms,
  angleBetweenThreeAtoms,
  dihedralAngleBetweenAtoms,
  radiansToDegrees,
} from '@/utils/geometry';

export function useMeasurement() {
  const { getAtomById } = useMoleculeStore();
  const {
    measurementMode,
    measurementAtomBuffer,
    measurements,
    setMeasurementMode,
    addMeasurement,
    removeMeasurement,
    clearMeasurements,
    addAtomToMeasurement,
    clearMeasurementBuffer,
  } = useUIStore();

  const getRequiredAtomCount = useCallback((type: MeasurementType): number => {
    switch (type) {
      case 'bond-length':
        return 2;
      case 'bond-angle':
        return 3;
      case 'dihedral':
        return 4;
      default:
        return 2;
    }
  }, []);

  const startMeasurement = useCallback((type: MeasurementType) => {
    setMeasurementMode(type);
    clearMeasurementBuffer();
  }, [setMeasurementMode, clearMeasurementBuffer]);

  const cancelMeasurement = useCallback(() => {
    setMeasurementMode(null);
    clearMeasurementBuffer();
  }, [setMeasurementMode, clearMeasurementBuffer]);

  const createMeasurement = useCallback(() => {
    if (!measurementMode) return null;

    const requiredCount = getRequiredAtomCount(measurementMode);
    if (measurementAtomBuffer.length < requiredCount) return null;

    const atomIds = measurementAtomBuffer.slice(0, requiredCount);
    const atoms = atomIds.map(id => getAtomById(id)).filter((a): a is Atom => a !== undefined);

    if (atoms.length < requiredCount) return null;

    let value = 0;
    let unit = '';

    switch (measurementMode) {
      case 'bond-length':
        value = distanceBetweenAtoms(atoms[0], atoms[1]);
        unit = 'Å';
        break;
      case 'bond-angle':
        value = radiansToDegrees(angleBetweenThreeAtoms(atoms[0], atoms[1], atoms[2]));
        unit = '°';
        break;
      case 'dihedral':
        value = radiansToDegrees(dihedralAngleBetweenAtoms(atoms[0], atoms[1], atoms[2], atoms[3]));
        unit = '°';
        break;
    }

    const measurement: Measurement = {
      id: `measurement-${Date.now()}`,
      type: measurementMode,
      atomIds,
      value,
      unit,
    };

    return measurement;
  }, [measurementMode, measurementAtomBuffer, getAtomById, getRequiredAtomCount]);

  const confirmMeasurement = useCallback(() => {
    const measurement = createMeasurement();
    if (measurement) {
      addMeasurement(measurement);
      cancelMeasurement();
    }
  }, [createMeasurement, addMeasurement, cancelMeasurement]);

  useEffect(() => {
    if (!measurementMode) return;

    const requiredCount = getRequiredAtomCount(measurementMode);
    if (measurementAtomBuffer.length === requiredCount) {
      confirmMeasurement();
    }
  }, [measurementAtomBuffer, measurementMode, getRequiredAtomCount, confirmMeasurement]);

  return {
    measurementMode,
    measurementAtomBuffer,
    measurements,
    requiredAtomCount: measurementMode ? getRequiredAtomCount(measurementMode) : 0,
    startMeasurement,
    cancelMeasurement,
    removeMeasurement,
    clearMeasurements,
    addAtomToMeasurement,
  };
}
