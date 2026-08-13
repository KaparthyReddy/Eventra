/**
 * Real-time Weather Evacuation Routing Service
 * Integrates Doppler radar telemetry with dynamic zone evacuation algorithms.
 */

export const StormRiskSeverity = {
    LOW: 'LOW',
    MODERATE: 'MODERATE',
    HIGH: 'HIGH',
    CRITICAL: 'CRITICAL'
};

export const calculateEvacuationVectors = (radarTelemetry, zoneLayout) => {
    const { stormTrajectoryAngle, windSpeedKmh, lightningRiskRadiusKm, centerCoordinates } = radarTelemetry;

    return zoneLayout.map((zone) => {
        const zoneDistance = Math.hypot(
            zone.coordinates.lat - centerCoordinates.lat,
            zone.coordinates.lng - centerCoordinates.lng
        );

        const isDirectPath = Math.abs(zone.bearingAngle - stormTrajectoryAngle) <= 45;
        let riskLevel = StormRiskSeverity.LOW;

        if (zoneDistance <= lightningRiskRadiusKm) {
            riskLevel = isDirectPath ? StormRiskSeverity.CRITICAL : StormRiskSeverity.HIGH;
        } else if (zoneDistance <= lightningRiskRadiusKm * 1.5) {
            riskLevel = StormRiskSeverity.MODERATE;
        }

        // Staggered departure window calculation based on risk and capacity
        const staggerDelayMinutes = riskLevel === StormRiskSeverity.CRITICAL ? 0 :
            riskLevel === StormRiskSeverity.HIGH ? 5 :
            riskLevel === StormRiskSeverity.MODERATE ? 12 : 20;

        const recommendedExit = zone.assignedExits
            .filter(exit => !exit.isBlocked)
            .sort((a, b) => a.currentCongestion - b.currentCongestion)[0] || zone.defaultExit;

        return {
            zoneId: zone.id,
            zoneName: zone.name,
            riskLevel,
            staggerDelayMinutes,
            recommendedExit: recommendedExit.name,
            evacuationStatus: riskLevel === StormRiskSeverity.CRITICAL ? 'EVACUATE_IMMEDIATELY' : 'STAGGERED_PREPARE',
            estimatedTimeOfArrivalStormMin: Math.max(1, Math.round((zoneDistance / Math.max(windSpeedKmh, 1)) * 60))
        };
    });
};
