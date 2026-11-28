import React, { useState, useEffect } from 'react';
import { useSystem } from '../context/SystemContext';
import { useAuth } from '../context/AuthContext';
import { ApiService } from '../services/api';
import { 
  KafkaDomainEvent, 
  CircuitBreakerState, 
  ChaosConfig, 
  InterServiceTrace, 
  DistributedTraceSpan,
  ServiceHealthMetrics,
  KafkaTopic
} from '../types';
import { 
  Server, 
  Activity, 
  Key, 
  ShieldCheck, 
  Zap, 
  RefreshCw, 
  ArrowRight, 
  Network, 
  Layers, 
  Radio, 
  GitCommit, 
  Database,
  ShieldAlert,
  Bug,
  Workflow,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Terminal,
  RadioTower,
  Play,
  RotateCcw,
  Check,
  X,
  Gauge,
  Cpu,
  HardDrive,
  Copy,
  Clock,
  ExternalLink,
  ChevronRight,
  Sliders,
  Sparkles
} from 'lucide-react';

export const ArchitectureHub: React.FC = () => {
  const { 
    eurekaInstances, 
    traces, 
    refreshTraces, 
    surgeActive, 
    surgeRate,
    toggleSurge,
    triggerBurstLoad,
    gatewayMode,
    setGatewayMode,
    gatewayUrl,
    setGatewayUrl,
    circuitBreakers,
    updateCircuitBreaker,
    resetCircuitBreaker,
    chaosConfigs,
    updateChaosConfig,
    kafkaEvents,
    publishKafkaEvent
  } = useSystem();

  const { user, token, decodedToken } = useAuth();
  
  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'HEALTH' | 'TRACES' | 'RESILIENCE' | 'KAFKA' | 'EUREKA' | 'JWT' | 'GATEWAY'
  >('OVERVIEW');

  const [isBursting, setIsBursting] = useState<boolean>(false);
  const [inspectingKafkaEvent, setInspectingKafkaEvent] = useState<KafkaDomainEvent | null>(null);
  const [selectedKafkaTopic, setSelectedKafkaTopic] = useState<string>('ALL');
  
  // Distributed Tracing Waterfall State
  const [selectedTraceForWaterfall, setSelectedTraceForWaterfall] = useState<InterServiceTrace | null>(null);
  const [traceSpans, setTraceSpans] = useState<DistributedTraceSpan[]>([]);
  const [selectedSpan, setSelectedSpan] = useState<DistributedTraceSpan | null>(null);
  const [copiedHeader, setCopiedHeader] = useState<boolean>(false);

  // Service Health State
  const [serviceHealth, setServiceHealth] = useState<ServiceHealthMetrics[]>(() => ApiService.getServiceHealth());
  const [selectedHealthService, setSelectedHealthService] = useState<string>('ORDER-SERVICE');
  const [actuatorTab, setActuatorTab] = useState<'health' | 'metrics' | 'env' | 'info'>('health');

  // Custom Kafka Event Producer Form State
  const [customTopic, setCustomTopic] = useState<KafkaTopic>('order.events');
  const [customEventType, setCustomEventType] = useState<string>('OrderCreatedEvent');
  const [customKey, setCustomKey] = useState<string>('ORD-CUSTOM-99');
  const [customPayloadJson, setCustomPayloadJson] = useState<string>(
    JSON.stringify({ orderId: 'ORD-CUSTOM-99', customer: 'Alex Johnson', total: 42.50, itemsCount: 3 }, null, 2)
  );

  // Refresh health metrics periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setServiceHealth(ApiService.getServiceHealth());
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateBurst = async () => {
    setIsBursting(true);
    await triggerBurstLoad(500);
    setTimeout(() => setIsBursting(false), 1200);
  };

  const handleOpenTraceWaterfall = (trace: InterServiceTrace) => {
    setSelectedTraceForWaterfall(trace);
    const spans = ApiService.getDistributedTraceDetails(trace.trace_id);
    setTraceSpans(spans);
    setSelectedSpan(spans[0] || null);
  };

  const handlePublishCustomKafka = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(customPayloadJson);
      publishKafkaEvent({
        topic: customTopic,
        partition: customTopic === 'order.events' ? 1 : customTopic === 'payment.events' ? 0 : 2,
        key: customKey,
        eventType: customEventType as any,
        payload: parsed,
        producerService: 'quickbite-admin-orchestrator'
      });
      alert(`Published event "${customEventType}" to topic "${customTopic}" successfully!`);
    } catch {
      alert('Invalid JSON in payload. Please check syntax.');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHeader(true);
    setTimeout(() => setCopiedHeader(false), 2000);
  };

  const activeHealthNode = serviceHealth.find(s => s.service_name === selectedHealthService) || serviceHealth[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans">
      
      {/* Top Banner Header */}
      <div className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl shadow-lg shadow-emerald-500/20 text-white">
              <Server className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Microservices Architecture Hub
                </h1>
                <span className="text-[11px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  EUREKA CLUSTER UP (6 NODES)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Distributed Observability • OpenTelemetry Waterfall Tracing • Resilience4j Circuit Breakers • Apache Kafka Telemetry
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleSimulateBurst}
              disabled={isBursting}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-lg ${
                isBursting
                  ? 'bg-amber-600 text-white animate-pulse'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/20 active:scale-95'
              }`}
              title="Simulate 500 peak dining requests through Spring Cloud Gateway"
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>{isBursting ? 'Processing 500 Surging Requests...' : '⚡ Simulate 500 Peak Requests'}</span>
            </button>

            <button
              onClick={toggleSurge}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
                surgeActive
                  ? 'bg-gradient-to-r from-amber-500 to-rose-600 text-white border-transparent shadow-lg shadow-rose-500/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Zap className={`w-4 h-4 ${surgeActive ? 'fill-yellow-200 text-yellow-200' : 'text-slate-400'}`} />
              <span>{surgeActive ? `Peak Surge (${surgeRate.toFixed(2)}x)` : 'Enable Peak Surge'}</span>
            </button>

            <button
              onClick={refreshTraces}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold border border-slate-700 transition"
              title="Refresh telemetry and Eureka registry"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex border-b border-slate-800 bg-slate-900/60 rounded-t-2xl px-4 pt-3 overflow-x-auto scrollbar-none">
          {[
            { id: 'OVERVIEW', label: 'Topology Diagram', icon: Layers },
            { id: 'HEALTH', label: 'Service Health & CPU', icon: Cpu },
            { id: 'TRACES', label: `Distributed Traces (${traces.length})`, icon: Activity },
            { id: 'RESILIENCE', label: `Resilience4j & Chaos (${circuitBreakers.filter(c => c.state === 'OPEN').length} Open)`, icon: ShieldAlert },
            { id: 'KAFKA', label: `Kafka Event Stream (${kafkaEvents.length})`, icon: Workflow },
            { id: 'EUREKA', label: `Eureka Registry (${eurekaInstances.length})`, icon: Radio },
            { id: 'JWT', label: 'JWT Token Security', icon: Key },
            { id: 'GATEWAY', label: 'Gateway Routes & Config', icon: Network },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Topology Diagram */}
        {activeTab === 'OVERVIEW' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-8">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-400" />
                <span>QuickBite Microservices Architecture & Orchestration Flow</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Visualizing consumer orders flowing through Spring Cloud Gateway, registering with Eureka Discovery, executing OpenFeign synchronous payment authorization, and publishing asynchronous domain events to Kafka.
              </p>
            </div>

            {/* Visual Node Graph */}
            <div className="p-6 bg-slate-950/90 rounded-2xl border border-slate-800 relative overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                
                {/* 1. Client Layer */}
                <div className="space-y-4 text-center">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    1. Consumers & Operators
                  </div>
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-600/20 border border-orange-400/30">
                    <div className="text-xs font-bold">QuickBite React Client</div>
                    <div className="text-[10px] text-orange-100 mt-1">Port 3000 • JWT Bearer Auth</div>
                  </div>
                  <div className="flex justify-center text-slate-500">
                    <ArrowRight className="w-5 h-5 md:rotate-0 rotate-90 text-orange-400 animate-pulse" />
                  </div>
                </div>

                {/* 2. Gateway Layer */}
                <div className="space-y-4 text-center">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    2. API Gateway & Auth
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-800 border-2 border-indigo-500/60 shadow-lg text-white">
                    <div className="flex items-center justify-center gap-1.5 font-bold text-xs text-indigo-300">
                      <Network className="w-4 h-4" />
                      Spring Cloud Gateway
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-1">Port :8080 • JWT Filter</div>
                    <div className="mt-2 text-[10px] bg-indigo-950/80 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
                      Routes: /api/**
                    </div>
                  </div>

                  {/* Auth Microservice linked */}
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-left text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">AUTH-SERVICE</span>
                      <span className="text-[10px] font-mono text-emerald-400">:8081</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">JWT token issuance & verification</p>
                  </div>
                </div>

                {/* 3. Eureka Registry & Kafka Cluster */}
                <div className="space-y-4 md:col-span-2">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/80 to-teal-950/80 border border-emerald-500/50 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
                        <div>
                          <div className="text-xs font-bold text-emerald-300">EUREKA DISCOVERY SERVER</div>
                          <div className="text-[10px] text-slate-400 font-mono">Port :8761 • Registry & Dynamic Load Balancing</div>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                        6 Nodes UP
                      </span>
                    </div>
                  </div>

                  {/* Domain Microservices */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    
                    {/* Restaurant Service */}
                    <div className="p-3.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-orange-400 transition">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-orange-400">RESTAURANT</span>
                        <span className="text-[10px] font-mono text-slate-400">:8082</span>
                      </div>
                      <div className="text-[10px] text-slate-300 mt-1">Catalog & Menu DB</div>
                    </div>

                    {/* Order Service */}
                    <div className="p-3.5 rounded-xl bg-slate-800 border-2 border-emerald-500/70 hover:border-emerald-400 transition">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400">ORDER-SERVICE</span>
                        <span className="text-[10px] font-mono text-slate-400">:8083</span>
                      </div>
                      <div className="text-[10px] text-slate-300 mt-1">State Machine Engine</div>
                    </div>

                    {/* Payment Service */}
                    <div className="p-3.5 rounded-xl bg-slate-800 border border-purple-500/70 hover:border-purple-400 transition">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-purple-400">PAYMENT</span>
                        <span className="text-[10px] font-mono text-slate-400">:8084</span>
                      </div>
                      <div className="text-[10px] text-slate-300 mt-1">OpenFeign Charge Rail</div>
                    </div>

                  </div>

                  {/* Kafka Streaming layer */}
                  <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Workflow className="w-4 h-4 text-indigo-400" />
                      <span className="font-bold text-indigo-300">Apache Kafka Cluster (:9092)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      order.events • payment.events • restaurant.kitchen • courier.telemetry
                    </span>
                  </div>

                </div>

              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Service Health Monitoring & Actuator Telemetry */}
        {activeTab === 'HEALTH' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-emerald-400" />
                  <span>Microservices Health, JVM Metrics & Spring Boot Actuator</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Live CPU sparklines, JVM Heap memory utilization, active thread pools, and Spring Boot Actuator endpoints.
                </p>
              </div>

              <span className="text-xs text-slate-400 font-mono">
                Telemetry Tick: Every 3000ms
              </span>
            </div>

            {/* Health Nodes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {serviceHealth.map(svc => (
                <div
                  key={svc.service_name}
                  onClick={() => setSelectedHealthService(svc.service_name)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedHealthService === svc.service_name
                      ? 'bg-slate-800 border-emerald-500 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/40'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-bold text-sm text-white font-mono">{svc.service_name}</div>
                      <span className="text-[10px] text-slate-400 font-mono">Port :{svc.port} • {svc.instance_id}</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      svc.status === 'UP' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {svc.status}
                    </span>
                  </div>

                  {/* CPU Sparkline & Progress */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">CPU Usage:</span>
                      <span className="font-mono font-bold text-white">{svc.cpu_percent}%</span>
                    </div>
                    
                    {/* Mini Sparkline Bar Chart */}
                    <div className="flex items-end gap-1 h-8 bg-slate-900 p-1 rounded-md">
                      {svc.cpu_history.map((val, idx) => (
                        <div
                          key={idx}
                          style={{ height: `${val}%` }}
                          className={`flex-1 rounded-xs transition-all ${
                            val > 75 ? 'bg-rose-500' : val > 50 ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Heap Memory Progress */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                        <span>JVM Heap:</span>
                        <span className="font-mono text-slate-200">
                          {svc.memory_used_mb}MB / {svc.memory_max_mb}MB
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          style={{ width: `${Math.round((svc.memory_used_mb / svc.memory_max_mb) * 100)}%` }}
                          className="h-full bg-indigo-500 rounded-full"
                        />
                      </div>
                    </div>

                    {/* Latencies & Threads */}
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 font-mono">
                      <span>Threads: {svc.active_threads}/{svc.thread_pool_size}</span>
                      <span>P95: {svc.p95_ms}ms</span>
                      <span>Uptime: {svc.uptime.split(' ')[0]}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Actuator Explorer Panel */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-sm text-white">
                    Spring Boot Actuator Explorer: <span className="text-emerald-400 font-mono">{activeHealthNode.service_name}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1 text-xs">
                  {(['health', 'metrics', 'env', 'info'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActuatorTab(tab)}
                      className={`px-3 py-1 rounded-lg font-mono text-xs transition ${
                        actuatorTab === tab
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      /actuator/{tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* JSON response box */}
              <div>
                <pre className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto max-h-56 leading-relaxed">
                  {JSON.stringify(JSON.parse(activeHealthNode.actuator_endpoints[actuatorTab] || '{}'), null, 2)}
                </pre>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: Distributed Waterfall Tracing (OpenTelemetry/Jaeger Style) */}
        {activeTab === 'TRACES' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-400" />
                  <span>OpenTelemetry & OpenFeign Distributed Waterfall Traces</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Inspect end-to-end request latency, child spans, Spring Cloud OpenFeign synchronous charges, and B3 context propagation headers.
                </p>
              </div>

              <span className="text-xs text-slate-400 font-mono">
                {traces.length} Traces Logged
              </span>
            </div>

            {/* Traces List Table with Click-to-Waterfall */}
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {traces.map((trace) => (
                <div
                  key={trace.trace_id}
                  onClick={() => handleOpenTraceWaterfall(trace)}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-emerald-500/60 transition font-mono text-xs space-y-2 cursor-pointer group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-bold">
                        {trace.trace_id}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        trace.method === 'POST' ? 'bg-blue-900/60 text-blue-400' : 'bg-emerald-900/60 text-emerald-400'
                      }`}>
                        {trace.method}
                      </span>
                      <span className="text-slate-300 font-bold">{trace.endpoint}</span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-emerald-400 font-bold">{trace.status_code} OK</span>
                      <span className="text-amber-400">{trace.latency_ms}ms</span>
                      <button
                        type="button"
                        className="px-2.5 py-1 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-[10px] font-bold group-hover:bg-emerald-600 group-hover:text-white transition flex items-center gap-1"
                      >
                        Waterfall Spans <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-300 font-semibold">{trace.source_service}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300 font-semibold">{trace.target_service}</span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px]">
                      {trace.feign_client_used && (
                        <span className="bg-purple-900/50 text-purple-300 px-2 py-0.5 rounded border border-purple-700 font-bold">
                          Spring Cloud OpenFeign
                        </span>
                      )}
                      <span className="text-slate-500">
                        {new Date(trace.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 bg-slate-900/90 p-2 rounded-lg">
                    Payload: <span className="text-slate-200">{trace.payload_summary}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Resilience4j Circuit Breakers & Chaos Simulator */}
        {activeTab === 'RESILIENCE' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-400" />
                  <span>Resilience4j Circuit Breaker Cluster & Chaos Fault Injection</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Protects synchronous OpenFeign inter-service boundaries from cascading thread pool exhaustion. Evaluates failure rate sliding windows and switches between CLOSED, OPEN, and HALF_OPEN states.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-slate-950 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-xl">
                  Sliding Window: 10 Calls • Threshold: 50%
                </span>
              </div>
            </div>

            {/* Circuit Breakers Cards with Sliding Window Ring Buffers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {circuitBreakers.map(cb => {
                const isOpen = cb.state === 'OPEN';
                const isHalfOpen = cb.state === 'HALF_OPEN';

                return (
                  <div 
                    key={cb.service}
                    className={`p-5 rounded-2xl border transition-all ${
                      isOpen 
                        ? 'bg-rose-950/20 border-rose-600/70 ring-1 ring-rose-500/40' 
                        : isHalfOpen 
                          ? 'bg-amber-950/20 border-amber-600/70 ring-1 ring-amber-500/40' 
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sm text-white">{cb.service}</span>
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                            isOpen 
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse' 
                              : isHalfOpen 
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }`}>
                            {cb.state}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{cb.lastStateChange}</p>
                      </div>

                      {/* Override Controls */}
                      <div className="flex items-center gap-1.5">
                        {isOpen ? (
                          <button
                            type="button"
                            onClick={() => resetCircuitBreaker(cb.service)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" /> Reset (CLOSED)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateCircuitBreaker(cb.service, 'OPEN')}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <AlertTriangle className="w-3 h-3" /> Trip (OPEN)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => updateCircuitBreaker(cb.service, 'HALF_OPEN')}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
                          title="Permit 3 probe trial calls"
                        >
                          Half-Open
                        </button>
                      </div>
                    </div>

                    {/* Sliding Window Ring Buffer Visualization (10 slots) */}
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800/80 mb-4 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Ring Buffer (Last 10 Executions):</span>
                        <span className="font-mono text-slate-300">{cb.failedCalls} failed / {cb.bufferedCalls || 10} recorded</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: 10 }).map((_, idx) => {
                          const isFailed = idx < cb.failedCalls;
                          return (
                            <div
                              key={idx}
                              className={`flex-1 h-3 rounded-xs transition ${
                                isFailed ? 'bg-rose-500' : 'bg-emerald-400'
                              }`}
                              title={isFailed ? 'Failed request in window' : 'Successful 200 OK'}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Metrics Bar */}
                    <div className="space-y-3 pt-2 border-t border-slate-800/80">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Failure Rate Sliding Window</span>
                          <span className={`font-mono font-bold ${cb.failureRate > cb.failureRateThreshold ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {cb.failureRate.toFixed(1)}% / {cb.failureRateThreshold}% limit
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            style={{ width: `${Math.min(100, cb.failureRate * 2)}%` }}
                            className={`h-full transition-all duration-500 ${cb.failureRate > cb.failureRateThreshold ? 'bg-rose-500' : 'bg-emerald-500'}`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                        <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                          <span className="text-slate-500 block">Buffered</span>
                          <span className="text-slate-200 font-bold">{cb.bufferedCalls} calls</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                          <span className="text-slate-500 block">Failed</span>
                          <span className="text-rose-400 font-bold">{cb.failedCalls}</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                          <span className="text-slate-500 block">Fallbacks</span>
                          <span className="text-amber-400 font-bold">{cb.fallbackTriggeredCount} executed</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Chaos Monkey Fault Injection Engine */}
            <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bug className="w-5 h-5 text-amber-400" />
                  <h4 className="text-sm font-bold text-white">Chaos Monkey Fault Injection Control Plane</h4>
                </div>
                <span className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2.5 py-0.5 rounded">
                  Simian Army • Synthetic SOA Faults
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Inject synthetic network latency spikes or 500 error responses into inter-service Feign calls to test how Resilience4j transitions states and activates fallback execution.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {chaosConfigs.map(cfg => (
                  <div key={cfg.service} className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-slate-200">{cfg.service}</span>
                      <button
                        type="button"
                        onClick={() => updateChaosConfig({ ...cfg, enabled: !cfg.enabled })}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded transition ${
                          cfg.enabled ? 'bg-amber-500 text-black' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {cfg.enabled ? 'INJECTING' : 'DISABLED'}
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400">Fault Injection Type:</label>
                      <select
                        value={cfg.faultType}
                        onChange={e => updateChaosConfig({ ...cfg, faultType: e.target.value as any, enabled: e.target.value !== 'NONE' })}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                      >
                        <option value="NONE">None (Healthy)</option>
                        <option value="LATENCY">High Latency Spike (2500ms)</option>
                        <option value="ERROR_500">500 Internal Server Error</option>
                        <option value="SERVICE_UNAVAILABLE">503 Service Unavailable</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: Kafka Event Streaming Telemetry */}
        {activeTab === 'KAFKA' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Workflow className="w-5 h-5 text-indigo-400" />
                  <span>Event-Driven Telemetry & Apache Kafka Topic Partitions</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Decoupled asynchronous domain events published across QuickBite bounded contexts: order orchestration, payment settlements, kitchen ticket queues, and live courier GPS pings.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    publishKafkaEvent({
                      topic: 'courier.telemetry',
                      partition: 3,
                      key: 'QB-ECO-19',
                      eventType: 'CourierGpsPingEvent',
                      payload: {
                        courierName: 'Mateo Rossi',
                        speedKmh: 36,
                        lat: 40.7135,
                        lng: -74.0040,
                        battery: '94%'
                      },
                      producerService: 'quickbite-courier-telemetry'
                    });
                  }}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-indigo-600/25"
                >
                  <Play className="w-3.5 h-3.5" /> Publish GPS Event
                </button>
              </div>
            </div>

            {/* Kafka Cluster Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Total Log Events</span>
                <span className="font-mono text-xl font-black text-white">{kafkaEvents.length}</span>
              </div>
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Active Topics</span>
                <span className="font-mono text-xl font-black text-indigo-400">4 Topics (12 Partitions)</span>
              </div>
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Consumer Groups</span>
                <span className="font-mono text-xl font-black text-emerald-400">4 Groups (0 Lag)</span>
              </div>
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">Brokers Status</span>
                <span className="font-mono text-xl font-black text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> 3/3 ISR UP
                </span>
              </div>
            </div>

            {/* Topic Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {['ALL', 'order.events', 'payment.events', 'restaurant.kitchen', 'courier.telemetry'].map(topic => (
                <button
                  key={topic}
                  onClick={() => setSelectedKafkaTopic(topic)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                    selectedKafkaTopic === topic 
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {topic === 'ALL' ? 'All Topics' : topic}
                </button>
              ))}
            </div>

            {/* Kafka Event Stream Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
              <table className="w-full text-left font-mono text-xs">
                <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Offset</th>
                    <th className="py-3 px-4">Topic</th>
                    <th className="py-3 px-4">Partition</th>
                    <th className="py-3 px-4">Event Type</th>
                    <th className="py-3 px-4">Key</th>
                    <th className="py-3 px-4">Producer</th>
                    <th className="py-3 px-4 text-right">Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-[11px]">
                  {kafkaEvents
                    .filter(e => selectedKafkaTopic === 'ALL' || e.topic === selectedKafkaTopic)
                    .map(evt => (
                      <tr key={evt.eventId} className="hover:bg-slate-800/40 transition">
                        <td className="py-2.5 px-4 font-bold text-slate-300">#{evt.offset}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            evt.topic === 'order.events'
                              ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                              : evt.topic === 'payment.events'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : evt.topic === 'restaurant.kitchen'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          }`}>
                            {evt.topic}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-400">P-{evt.partition}</td>
                        <td className="py-2.5 px-4 font-bold text-white">{evt.eventType}</td>
                        <td className="py-2.5 px-4 text-slate-300">{evt.key}</td>
                        <td className="py-2.5 px-4 text-slate-400">{evt.producerService}</td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setInspectingKafkaEvent(evt)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded text-[10px] font-bold border border-slate-700 transition"
                          >
                            Inspect JSON
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Custom Event Producer Form */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <Play className="w-4 h-4" />
                <span>Interactive Kafka Domain Event Producer Tool</span>
              </h4>

              <form onSubmit={handlePublishCustomKafka} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Target Topic:</label>
                  <select
                    value={customTopic}
                    onChange={e => setCustomTopic(e.target.value as KafkaTopic)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                  >
                    <option value="order.events">order.events</option>
                    <option value="payment.events">payment.events</option>
                    <option value="restaurant.kitchen">restaurant.kitchen</option>
                    <option value="courier.telemetry">courier.telemetry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Event Type:</label>
                  <input
                    type="text"
                    value={customEventType}
                    onChange={e => setCustomEventType(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Event Partition Key:</label>
                  <input
                    type="text"
                    value={customKey}
                    onChange={e => setCustomKey(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-slate-400 mb-1">Payload JSON Content:</label>
                  <textarea
                    rows={3}
                    value={customPayloadJson}
                    onChange={e => setCustomPayloadJson(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-emerald-300 font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition shadow-lg shadow-indigo-600/20"
                  >
                    Produce & Publish to Kafka Cluster
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 6: Eureka Registry */}
        {activeTab === 'EUREKA' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-emerald-400" />
                  <span>Eureka Service Discovery Registry (Port 8761)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Instances currently registered with Eureka. Renewal threshold 85%, heartbeat interval 30s.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Load Balancer:</span>
                <span className="font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded">
                  RoundRobin / Feign Client
                </span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Application Service</th>
                    <th className="py-3 px-4">Instance ID</th>
                    <th className="py-3 px-4">Port</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">CPU / Load</th>
                    <th className="py-3 px-4">Traffic (RPS)</th>
                    <th className="py-3 px-4">Last Renewal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
                  {eurekaInstances.map(svc => (
                    <tr key={svc.instance_id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4 font-bold text-emerald-400">{svc.service_name}</td>
                      <td className="py-3 px-4 text-slate-300">{svc.instance_id}</td>
                      <td className="py-3 px-4 text-amber-400">:{svc.port}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          {svc.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">{svc.load_percentage}%</td>
                      <td className="py-3 px-4 text-slate-300">{svc.requests_per_sec} req/s</td>
                      <td className="py-3 px-4 text-slate-500 text-[10px]">{svc.last_heartbeat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: JWT Token Security Inspector */}
        {activeTab === 'JWT' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-400" />
                <span>JWT Authentication & Token Claims Inspector</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every request passing through Spring Cloud Gateway validates the Bearer token and checks role authorization claims.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Encoded Bearer JWT Token:</span>
                  <span className="text-emerald-400 font-mono text-[10px]">Authorization: Bearer &lt;token&gt;</span>
                </div>
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs break-all text-amber-300/90 leading-relaxed max-h-48 overflow-y-auto">
                  {token || 'No active JWT token issued.'}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-300">Decoded Token Claims:</div>
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 max-h-48 overflow-y-auto">
                  <pre>{JSON.stringify(decodedToken, null, 2)}</pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: Gateway Routes & Config */}
        {activeTab === 'GATEWAY' && (
          <div className="bg-slate-900/80 border-x border-b border-slate-800 rounded-b-2xl p-6 shadow-2xl space-y-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Network className="w-5 h-5 text-indigo-400" />
                <span>Spring Cloud Gateway Routes & Proxy Configuration</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Path-based routing and filters configuration for port :8080.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Route ID</th>
                    <th className="py-3 px-4">Path Predicate</th>
                    <th className="py-3 px-4">Eureka Target URI</th>
                    <th className="py-3 px-4">Filters Applied</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-[11px] font-mono">
                  <tr>
                    <td className="py-3 px-4 font-bold text-indigo-400">auth-route</td>
                    <td className="py-3 px-4 text-slate-300">/api/auth/**</td>
                    <td className="py-3 px-4 text-emerald-400">lb://AUTH-SERVICE</td>
                    <td className="py-3 px-4 text-slate-400">CorsFilter</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-indigo-400">restaurant-route</td>
                    <td className="py-3 px-4 text-slate-300">/api/restaurants/**</td>
                    <td className="py-3 px-4 text-emerald-400">lb://RESTAURANT-SERVICE</td>
                    <td className="py-3 px-4 text-slate-400">JwtAuthFilter, RateLimiter</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-indigo-400">order-route</td>
                    <td className="py-3 px-4 text-slate-300">/api/orders/**</td>
                    <td className="py-3 px-4 text-emerald-400">lb://ORDER-SERVICE</td>
                    <td className="py-3 px-4 text-slate-400">JwtAuthFilter, CircuitBreaker</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-indigo-400">payment-route</td>
                    <td className="py-3 px-4 text-slate-300">/api/payments/**</td>
                    <td className="py-3 px-4 text-emerald-400">lb://PAYMENT-SERVICE</td>
                    <td className="py-3 px-4 text-slate-400">JwtAuthFilter, IdempotencyKey</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs">
              <label className="block font-bold text-slate-300">Spring Cloud API Gateway Target Host</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={gatewayUrl}
                  onChange={e => setGatewayUrl(e.target.value)}
                  placeholder="http://localhost:8080"
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl font-mono text-xs text-white focus:outline-hidden focus:border-indigo-500"
                />
                <button
                  onClick={() => alert(`API Gateway configured to route requests via ${gatewayUrl}`)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition"
                >
                  Save Gateway
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* MODAL 1: OpenTelemetry / Jaeger Distributed Trace Waterfall Gantt Chart */}
      {selectedTraceForWaterfall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono px-2 py-0.5 rounded font-bold">
                    OPENTELEMETRY TRACE
                  </span>
                  <span className="font-mono font-bold text-white text-base">
                    {selectedTraceForWaterfall.trace_id}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 font-mono">
                  <span>Method: <strong className="text-white">{selectedTraceForWaterfall.method}</strong></span>
                  <span>Endpoint: <strong className="text-emerald-300">{selectedTraceForWaterfall.endpoint}</strong></span>
                  <span>Total Duration: <strong className="text-amber-400">{selectedTraceForWaterfall.latency_ms}ms</strong></span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTraceForWaterfall(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Waterfall Gantt Chart */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono border-b border-slate-800 pb-2">
                <span>Microservice / Operation Span Hierarchy</span>
                <span>Gantt Execution Timeline (0ms ➔ {selectedTraceForWaterfall.latency_ms}ms)</span>
              </div>

              <div className="space-y-2 pt-2">
                {traceSpans.map((span, idx) => {
                  const leftPercent = Math.round((span.start_time_ms / selectedTraceForWaterfall.latency_ms) * 100);
                  const widthPercent = Math.max(8, Math.round((span.duration_ms / selectedTraceForWaterfall.latency_ms) * 100));

                  const isSelected = selectedSpan?.span_id === span.span_id;

                  return (
                    <div
                      key={span.span_id}
                      onClick={() => setSelectedSpan(span)}
                      className={`p-3 rounded-xl border text-xs font-mono transition cursor-pointer ${
                        isSelected 
                          ? 'bg-slate-800/90 border-emerald-500 ring-1 ring-emerald-500/50' 
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        
                        {/* Span label */}
                        <div className="flex items-center gap-2 min-w-0 sm:w-1/2">
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                            span.span_kind === 'SERVER' ? 'bg-indigo-500/20 text-indigo-400' :
                            span.span_kind === 'CLIENT' ? 'bg-purple-500/20 text-purple-400' : 'bg-emerald-500/20 text-emerald-400'
                          }`}>
                            {span.span_kind}
                          </span>
                          <span className="font-bold text-white truncate">{span.service_name}</span>
                          <span className="text-slate-400 text-[10px] truncate">{span.operation_name}</span>
                        </div>

                        {/* Visual Gantt Bar */}
                        <div className="flex-1 relative h-6 bg-slate-900 rounded-md overflow-hidden flex items-center px-2">
                          <div
                            style={{ 
                              marginLeft: `${leftPercent}%`, 
                              width: `${widthPercent}%` 
                            }}
                            className={`h-4 rounded-xs transition-all ${
                              idx === 0 ? 'bg-indigo-500' :
                              idx === 1 ? 'bg-purple-500' :
                              idx === 2 ? 'bg-emerald-500' :
                              idx === 3 ? 'bg-amber-500' : 'bg-sky-500'
                            }`}
                          />
                          <span className="ml-auto text-[10px] text-slate-300 font-bold pl-2 shrink-0">
                            {span.duration_ms}ms
                          </span>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Span Metadata & Headers Drawer */}
            {selectedSpan && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">Span Inspector:</span>
                    <span className="text-emerald-400">{selectedSpan.span_id}</span>
                    {selectedSpan.parent_span_id && (
                      <span className="text-slate-500 text-[10px]">
                        (Parent: {selectedSpan.parent_span_id})
                      </span>
                    )}
                  </div>

                  {selectedSpan.b3_headers && (
                    <button
                      type="button"
                      onClick={() => copyToClipboard(selectedSpan.b3_headers!.traceparent)}
                      className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 transition"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedHeader ? 'Copied W3C Header!' : 'Copy traceparent'}</span>
                    </button>
                  )}
                </div>

                {/* Tags & Attributes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  {Object.entries(selectedSpan.tags).map(([k, v]) => (
                    <div key={k} className="p-2 bg-slate-900 rounded-lg flex items-center justify-between">
                      <span className="text-slate-400">{k}:</span>
                      <span className="text-slate-200 font-bold truncate max-w-[220px]">{String(v)}</span>
                    </div>
                  ))}
                </div>

                {/* B3 Traceparent Context */}
                {selectedSpan.b3_headers && (
                  <div className="p-2.5 bg-slate-900/90 rounded-lg text-[10px] text-slate-400 break-all space-y-0.5">
                    <div>W3C Context: <span className="text-emerald-400">{selectedSpan.b3_headers.traceparent}</span></div>
                    <div>X-B3-Sampled: <span className="text-amber-400">1 (100% Trace Sample Rate)</span></div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedTraceForWaterfall(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition"
              >
                Close Trace Visualizer
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: Kafka Payload JSON Inspector Modal */}
      {inspectingKafkaEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-white text-sm">{inspectingKafkaEvent.eventType}</span>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded font-mono">
                    Offset #{inspectingKafkaEvent.offset}
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-mono">Topic: {inspectingKafkaEvent.topic} • Partition {inspectingKafkaEvent.partition}</span>
              </div>
              <button
                type="button"
                onClick={() => setInspectingKafkaEvent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400 mb-1 block">Avro / JSON Serialized Domain Payload:</label>
              <pre className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto max-h-60">
                {JSON.stringify(inspectingKafkaEvent.payload, null, 2)}
              </pre>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  publishKafkaEvent({
                    topic: inspectingKafkaEvent.topic,
                    partition: inspectingKafkaEvent.partition,
                    key: inspectingKafkaEvent.key,
                    eventType: inspectingKafkaEvent.eventType,
                    payload: inspectingKafkaEvent.payload,
                    producerService: inspectingKafkaEvent.producerService
                  });
                  alert(`Re-emitted event ${inspectingKafkaEvent.eventType} to test consumer idempotency!`);
                }}
                className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 rounded-xl text-xs font-bold transition flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Replay Event
              </button>

              <button
                type="button"
                onClick={() => setInspectingKafkaEvent(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
