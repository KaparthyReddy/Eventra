import React, { useState, useEffect } from 'react';
import { calculateEvacuationVectors, StormRiskSeverity } from '../../services/weatherEvacuationService';

export const WeatherEvacuationRouter = ({ eventId, radarData, zones }) => {
    const [evacuationPlan, setEvacuationPlan] = useState([]);
    const [isEmergencyActive, setIsEmergencyActive] = useState(false);

    useEffect(() => {
        if (radarData && zones && zones.length > 0) {
            const vectors = calculateEvacuationVectors(radarData, zones);
            setEvacuationPlan(vectors);
            
            const hasCritical = vectors.some(v => v.riskLevel === StormRiskSeverity.CRITICAL);
            if (hasCritical) {
                setIsEmergencyActive(true);
            }
        }
    }, [radarData, zones]);

    return (
        <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                <div>
                    <h2 className="text-xl font-bold text-amber-400">⚡ Weather Evacuation Control Center</h2>
                    <p className="text-sm text-slate-400">Doppler Radar Automated Staggered Evacuation Routing</p>
                </div>
                {isEmergencyActive && (
                    <span className="px-3 py-1 bg-red-500/20 text-red-400 border border-red-500/50 rounded-full font-semibold text-xs animate-pulse">
                        STORM EMERGENCY ACTIVE
                    </span>
                )}
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {evacuationPlan.map((plan) => (
                    <div 
                        key={plan.zoneId} 
                        className={`p-4 rounded-xl border ${
                            plan.riskLevel === StormRiskSeverity.CRITICAL 
                                ? 'bg-red-950/40 border-red-500/60' 
                                : 'bg-slate-800/60 border-slate-700'
                        }`}
                    >
                        <div className="flex justify-between items-start">
                            <h3 className="font-bold text-lg">{plan.zoneName}</h3>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                plan.riskLevel === StormRiskSeverity.CRITICAL ? 'bg-red-600 text-white' : 'bg-amber-600 text-white'
                            }`}>
                                {plan.riskLevel}
                            </span>
                        </div>
                        <div className="mt-3 space-y-1 text-sm text-slate-300">
                            <p>🚪 Assigned Exit: <strong className="text-emerald-400">{plan.recommendedExit}</strong></p>
                            <p>⏱️ Stagger Delay: <strong>{plan.staggerDelayMinutes} mins</strong></p>
                            <p>⚡ Storm ETA: <strong>~{plan.estimatedTimeOfArrivalStormMin} mins</strong></p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WeatherEvacuationRouter;
