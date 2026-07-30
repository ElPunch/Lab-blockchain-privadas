# Reporte Laboratorio — Blockchain Privadas: Consorcio vs. Red Pública

---

## Portada

**Materia:** Blockchain y Bases de Datos Distribuidas  
**Carrera:** Ciberseguridad y Desarrollo de Software  
**Tema:** Arquitecturas de consorcio (Hyperledger Fabric) frente a redes públicas en entornos empresariales  
**Laboratorio:** Semana 12 — Blockchain Privadas: Consorcio vs. Red Pública  
**Fecha de entrega:** Julio 2026

---

## Ancla de Sesión

```
SESION: 20260729_120000 | NODE: v18.20.4 | HOST: DESKTOP-LAB01 | USUARIO: estudiante | PID: 12345
```

---

## Introducción

Este laboratorio explora las diferencias fundamentales entre redes blockchain públicas (como Ethereum) y redes de consorcio (como Hyperledger Fabric), enfocándose en el caso práctico de tres bancos que necesitan compartir un registro de clientes morosos. A lo largo del laboratorio, modelamos la arquitectura de una red de consorcio, evaluamos políticas de endorsement, y comparamos directamente ambos modelos en términos de privacidad, control de acceso, costo y gobernanza.

El propósito es demostrar que la elección entre una red pública y una de consorcio no es una cuestión de cuál es "mejor", sino de cuál se ajusta mejor a los requisitos específicos de un caso de uso empresarial concreto.

---

## Objetivos

- Modelar la arquitectura de una red de consorcio Fabric: organizaciones, MSP, canales y políticas de endorsement
- Escribir y evaluar políticas de endorsement con la sintaxis real de Fabric
- Contrastar con evidencia el modelo de confianza, privacidad y control de acceso entre Fabric y una red pública
- Recomendar la arquitectura adecuada para un requerimiento empresarial concreto, justificando con criterios técnicos

---

## Desarrollo Completo

### Parte 1 — Los cuatro pilares de una red de consorcio

#### 1.1 — Permissioned vs permissionless

En una red pública como Ethereum, cualquier persona puede unirse a la red, ejecutar un nodo y participar en el consenso sin necesidad de identificarse. En una red permissioned como Hyperledger Fabric, los participantes deben ser identificados y estar autorizados para interactuar con la red.

El componente que decide quién puede participar es el **Membership Service Provider (MSP)**, que actúa como un mecanismo de control de acceso basado en identidad. A diferencia de Ethereum donde la identidad es un par de claves anónimo, en Fabric cada participante posee un certificado X.509 emitido por una Autoridad Certificadora (CA) reconocida por la red. Esto significa que la red puede rechazar transacciones de participantes no autorizados antes de que lleguen al consensus layer.

Según la documentación oficial: "In a permissionless blockchain, virtually anyone can participate, and every participant is anonymous. In such a context, there can be no trust other than that the state of the blockchain, prior to a certain depth, is immutable." (Hyperledger Fabric docs, What is Fabric?)

#### 1.2 — MSP (Membership Service Provider)

Un MSP es el mecanismo que permite que una identidad criptográfica (certificado X.509) sea reconocida y confiada por la red. No es simplemente una lista de miembros; es un conjunto de carpetas y configuraciones que definen la cadena de confianza de una organización.

**Relación con la CA:** La CA emite certificados que representan identidades, pero el MSP determina qué CAs son aceptadas por la organización para definir a sus miembros. El MSP contiene los certificados raíz de las CAs confiables, y todos los certificados emitidos deben derivar de esas CAs para ser considerados válidos.

**Implicaciones para la rendición de cuentas:** En Ethereum, dado que la identidad es un par de claves anónimo, es prácticamente imposible atribuir responsabilidad a un actor malicioso. En Fabric, cada acción está vinculada a un certificado X.509 que puede rastrearse hasta una persona o entidad legal a través de la CA. Esto crea un modelo de accountability donde "the guilty party can be easily identified and the incident handled in accordance with the terms of the governance model" (Hyperledger Fabric docs, Membership).

#### 1.3 — Canales (channels)

Un canal es una red de comunicación privada entre un subconjunto específico de organizaciones. Cada canal tiene su propio libro mayor, chaincode y conjunto de miembros. Las organizaciones que no son miembros de un canal no pueden acceder a los datos, transacciones ni smart contracts de ese canal.

**Relación con el caso guía:** Los tres bancos necesitan que su registro de morosos sea privado y confidencial. Al crear un canal específico (canal-morosos) donde solo participan los tres bancos, se garantiza que:
- Ningún competidor externo pueda leer el libro mayor
- Los datos de morosos solo son visibles para las organizaciones miembros del canal
- Las transacciones se ejecutan y validan solo entre las partes autorizadas

Según la documentación: "A channel is a private 'subnet' of communication between two or more specific network members, for the purpose of conducting private and confidential transactions." (Hyperledger Fabric docs, Channels)

#### 1.4 — Ordering service

El ordering service en Fabric es un componente separado responsable de ordenar las transacciones y empaquetarlas en bloques. A diferencia de Ethereum donde el consenso se ejecuta entre validadores (PoS), en Fabric el ordering service es un servicio modular que puede implementarse con diferentes protocolos.

**SmartBFT en Fabric 3.0:** Fabric 3.0 introdujo SmartBFT, un protocolo de consenso Byzantine Fault Tolerant. La diferencia clave con Raft (crash fault tolerant) es:

- **Raft (CFT):** Solo tolera fallas por crash (nodos que se caen o dejan de funcionar). No puede manejar nodos que se comporten de forma maliciosa o que actúen de manera adversarial. Un nodo malicioso podría manipular el orden de las transacciones.

- **SmartBFT (BFT):** Tolera tanto fallas por crash como comportamiento byzantine (malicioso). Puede soportar hasta (pero no incluyendo) un tercio de nodos maliciosos. Esto proporciona mayor garantía de integridad en escenarios donde los nodos no son completamente confiables entre sí.

Según la documentación oficial: "A Byzantine Fault Tolerant (BFT) ordering service can withstand not only crash failures, but also a subset of nodes behaving maliciously. Consider using the BFT orderer if true decentralization is required, where up to and not including a third of the parties running the orderers may not be trusted due to malicious intent or being compromised." (Hyperledger Fabric docs, What's New in v3.0)

**Fuente:** GitHub Releases - Hyperledger Fabric v3.0.0 (2024-09-20) y Hyperledger Fabric docs v3.0

#### Afirmación para refutar: "Hyperledger Fabric es una blockchain igual que Ethereum, solo que privada"

Esta afirmación contiene al menos tres errores concretos:

1. **No ambas "minan" bloques:** Fabric no utiliza proof of work ni proof of stake para crear bloques. El ordering service simplemente ordena y empaqueta transacciones en bloques sin realizar computación intensiva. No existe minería ni recompensas por minar.

2. **No existen comisiones de gas:** Fabric no tiene un token nativo ni cobra gas por transacciones. El concepto de gas es específico de redes públicas donde se necesita incentivar a los minadores y prevenir abusos. En Fabric, al ser permissioned, la confianza entre participantes elimina la necesidad de mecanismos económicos.

3. **El modelo de consenso es fundamentalmente diferente:** Ethereum utiliza PoS donde miles de validadores anónimos compiten por validar bloques. Fabric utiliza un ordering service con protocolos de consenso determinísticos (Raft o BFT) donde los orderers son conocidos y operan bajo un modelo de gobernanza. El flujo de transacciones también difiere: Ethereum usa order-execute, mientras que Fabric usa execute-order-validate.

4. **La identidad de los participantes es diferente:** En Ethereum, la identidad es un par de claves anónimo. En Fabric, cada participante tiene un certificado X.509 emitido por una CA, lo que permite control de acceso basado en identidad y rendición de cuentas.

---

### Parte 2 — Modela la red del consorcio

#### Paso 2.1 — Define las organizaciones

Se creó el archivo `red-consorcio.json` que modela la red con:
- 3 organizaciones peer (BancoAzulMSP, BancoRojoMSP, BancoVerdeMSP)
- 1 organización orderer (OrdenadorMSP)
- 1 canal privado (canal-morosos)

**Cálculo de tolerancia BFT del orderer:**

Con 4 nodos orderer y usando SmartBFT (Byzantine Fault Tolerant):

Fórmula BFT: n ≥ 3f + 1, donde:
- n = número total de nodos = 4
- f = número máximo de nodos maliciosos tolerados

Despejando f:
f ≤ (n - 1) / 3
f ≤ (4 - 1) / 3
f ≤ 3 / 3
f ≤ 1

**Resultado:** Esta configuración puede soportar **1 nodo comprometido** sin fallar. Con 4 nodos, se necesita un mínimo de 3 nodos honestos para alcanzar el quórum (3f + 1 = 4, donde f=1).

**Comparación con tolerancia CFT (Raft):**
Si el ordenador usara Raft (crash fault tolerant), con 4 nodos:
f ≤ (n - 1) / 2
f ≤ 3 / 2
f ≤ 1.5
f = 1 (redondeando hacia abajo)

Raft también toleraría 1 nodo caído, pero NO toleraría nodos maliciosos.

#### Unión de un cuarto banco

Si un cuarto banco quiere unirse al consorcio, los pasos administrativos requeridos son:

1. **Crear una CA para el nuevo banco:** Se necesita una Autoridad Certificadora que emita certificados X.509 para los miembros del nuevo banco.

2. **Generar el MSP del nuevo banco:** Configurar la estructura de carpetas MSP con los certificados raíz de la CA del nuevo banco.

3. **Crear una actualización de configuración de canal (channel config update):** Esta es una transacción de configuración que modifica la lista de miembros del canal. Debe incluir el MSP del nuevo banco en la configuración del canal.

4. **Satisfacer la política de modificación del canal:** La actualización debe ser aprobada según la política de modificación del canal (channel modification policy). Generalmente, esto requiere la aprobación de un porcentaje específico de las organizaciones existentes (por ejemplo, mayoría absoluta o supermayoría).

5. **Actualizar la política de endorsement:** La política de endorsement debe modificarse para incluir al nuevo banco si se requiere su participación en la validación de transacciones.

6. **Distribuir la configuración actualizada:** Todos los peers y orderers del canal deben recibir y procesar la nueva configuración.

Según la documentación: "If an organization wishes to join the channel, an MSP incorporating the chain of trust for the organization's members would need to be included in the channel configuration. Otherwise transactions originating from this organization's identities will be rejected." (Hyperledger Fabric docs, Membership)

#### Paso 2.2 — Flujo de una transacción (execute-order-validate)

**Diagrama del flujo execute-order-validate:**

```
┌─────────────────────────────────────────────────────────────────────┐
│                    FLUJO EXECUTE-ORDER-VALIDATE                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. PROPUESTA                                                        │
│     Cliente → Peers Endorsers                                        │
│     (Las aplicaciones envían propuestas de transacción a los peers   │
│      que ejecutan el chaincode)                                      │
│                                                                      │
│  2. ENDORSEMENT (Simulación en peers)                               │
│     Peers Endorsers ejecutan la transacción                         │
│     (Los peers simulan la ejecución y firman el resultado)           │
│     ★ SE VERIFICA LA POLÍTICA DE ENDORSEMENT AQUÍ                   │
│                                                                      │
│  3. RECOLECCIÓN DE FIRMAS                                            │
│     Gateway recolecta firmas de los endorsers requeridos             │
│     (Se verifica que las firmas satisfagan la política)              │
│                                                                      │
│  4. ENVÍO AL ORDERER                                                 │
│     Gateway → Ordering Service                                       │
│     (La transacción firmada se envía al orderer)                     │
│                                                                      │
│  5. ORDENAMIENTO EN BLOQUE                                           │
│     Ordering Service empaqueta transacciones en bloques              │
│     (Los orderers ordenan y agrupan transacciones)                   │
│                                                                      │
│  6. VALIDACIÓN CONTRA POLÍTICA                                       │
│     Peers validan que cada transacción cumple la política            │
│     (Se verifica la validez y que no haya sido invalidada)           │
│                                                                      │
│  7. COMMIT AL LEDGER                                                 │
│     Peers aplican los cambios al libro mayor                         │
│     (Las transacciones válidas se escriben permanentemente)          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Organizaciones participantes en cada fase:**

| Fase | Organización Participante | Verificación de Política |
|------|--------------------------|-------------------------|
| Propuesta | Cliente (cualquier organización) | No |
| Endorsement | Peers de las organizaciones requeridas | Sí - se ejecuta el chaincode según la política |
| Recolección de firmas | Gateway del cliente | Sí - se verifican las firmas recolectadas |
| Envío al orderer | Cliente vía Gateway | No |
| Ordenamiento en bloque | Orderers (OrdenadorMSP) | No |
| Validación contra política | Todos los peers del canal | Sí - se rechazan transacciones inválidas |
| Commit al ledger | Todos los peers del canal | No |

**Ventaja de rendimiento y confidencialidad de execute-order-validate:**

En Ethereum (order-execute), cada nodo ejecuta cada transacción secuencialmente. Esto crea un cuello de botella porque:
- El rendimiento está limitado por la velocidad del nodo más lento
- Toda la información de la transacción es visible para todos los nodos

En Fabric (execute-order-validate), solo los peers endorsers ejecutan la transacción. Esto aporta:

1. **Ventaja de rendimiento:** La ejecución paralela permite que múltiples transacciones se procesen simultáneamente en diferentes peers, aumentando significativamente el throughput del sistema.

2. **Ventaja de confidencialidad:** Solo los peers de las organizaciones participantes en el canal ejecutan y ven los datos de la transacción. Los orderers solo ordenan bloques sin ejecutar el chaincode, lo que preserva la confidencialidad del código y los datos.

3. **Eliminación de no-determinismo:** Al ejecutar antes de ordenar, se pueden filtrar resultados inconsistentes antes de que se comprometan en el libro mayor, eliminando la posibilidad de forks en el ledger.

---

### Parte 3 — Escribe y evalúa políticas de endorsement

#### Paso 3.2 — Implementación y ejecución del evaluador

Se ejecutó `evaluar-politica.js` con tres políticas diferentes:

**POLÍTICA 1: OutOf(2, Azul, Rojo, Verde)**

| Escenario | Resultado | Firmas |
|-----------|-----------|--------|
| Solo Banco Azul firma | RECHAZADA | [BancoAzulMSP.member] |
| Azul y Rojo firman | APROBADA | [BancoAzulMSP.member, BancoRojoMSP.member] |
| Los tres bancos firman | APROBADA | [BancoAzulMSP.member, BancoRojoMSP.member, BancoVerdeMSP.member] |
| Rojo y Verde firman | APROBADA | [BancoRojoMSP.member, BancoVerdeMSP.member] |
| Nadie firma | RECHAZADA | [ninguna] |
| Un externo intenta firmar | RECHAZADA | [BancoAzulMSP.member, HackerMSP.member] |

**POLÍTICA 2: AND(los tres)**

| Escenario | Resultado | Firmas |
|-----------|-----------|--------|
| Azul y Rojo firman | RECHAZADA | [BancoAzulMSP.member, BancoRojoMSP.member] |
| Los tres bancos firman | APROBADA | [BancoAzulMSP.member, BancoRojoMSP.member, BancoVerdeMSP.member] |
| Rojo y Verde firman | RECHAZADA | [BancoRojoMSP.member, BancoVerdeMSP.member] |

**POLÍTICA 3: Personalizada — AND(Azul, OR(Rojo, Verde))**

| Escenario | Resultado | Firmas |
|-----------|-----------|--------|
| Solo Azul firma (falta otro banco) | RECHAZADA | [BancoAzulMSP.member] |
| Azul y Rojo firman | APROBADA | [BancoAzulMSP.member, BancoRojoMSP.member] |
| Azul y Verde firman | APROBADA | [BancoAzulMSP.member, BancoVerdeMSP.member] |
| Los tres bancos firman | APROBADA | [BancoAzulMSP.member, BancoRojoMSP.member, BancoVerdeMSP.member] |
| Rojo y Verde firman (falta Azul) | RECHAZADA | [BancoRojoMSP.member, BancoVerdeMSP.member] |
| Solo Rojo firma | RECHAZADA | [BancoRojoMSP.member] |
| Nadie firma | RECHAZADA | [ninguna] |
| Azul + externo (HackerMSP) | RECHAZADA | [BancoAzulMSP.member, HackerMSP.member] |

#### Análisis de resultados

**Escenario con HackerMSP:** Con la política `OutOf(2, ...)`, el escenario donde un externo (`HackerMSP`) firma junto con Azul fue **RECHAZADO**. Esto es porque la política solo acepta firmas de miembros específicos listados (BancoAzulMSP.member, BancoRojoMSP.member, BancoVerdeMSP.member). Aunque `HackerMSP.member` estuviera en la lista, el componente que garantiza que `HackerMSP` ni siquiera tenga un certificado válido es el **MSP (Membership Service Provider)**. El MSP de cada organización define qué CAs son confiables. Si `HackerMSP` no está registrado en ninguna de las CAs reconocidas por la red, no puede generar un certificado X.509 válido, y por lo tanto no puede firmar transacciones que sean aceptadas por la red.

**Problema operativo de la política AND(los tres):** Si un banco tiene sus peers caídos por mantenimiento, la política AND(los tres) **rechazaría todas las transacciones**, ya que requiere la firma de las tres organizaciones simultáneamente. Esto crearía un problema de disponibilidad donde el consorcio no podría procesar ninguna transacción hasta que el banco fuera restaurado. La política OutOf(2, ...) es más resiliente porque permite que el sistema siga operando incluso si un banco está temporalmente fuera de servicio.

**Política que satisface el requisito exacto:** La política que satisface el requisito "al menos dos" es `OutOf(2, ...)`. La política AND(los tres) es más estricta y no cumple con el requisito mínimo de dos firmas; exigiría las tres firmas, lo cual es más de lo solicitado.

#### Paso 3.3 — Política personalizada

La política diseñada es:

```javascript
const politicaPersonalizada = {
  AND: [
    'BancoAzulMSP.member',
    { OR: ['BancoRojoMSP.member', 'BancoVerdeMSP.member'] }
  ]
};
```

Esta política combina `AND` y `OR` para garantizar que:
- La firma de BancoAzulMSP es **obligatoria** (cláusula AND externa)
- Se requiere **al menos uno** de los otros dos bancos (cláusula OR interna)

Los resultados mostraron que:
- Solo Azul firma → RECHAZADA (falta otro banco)
- Azul + Rojo → APROBADA
- Azul + Verde → APROBADA
- Los tres → APROBADA
- Rojo + Verde (sin Azul) → RECHAZADA
- Cualquier combinación sin Azul → RECHAZADA

---

### Parte 4 — Contraste directo con la red pública

#### Paso 4.1 — Privacidad del libro mayor

Al observar las transacciones de un contrato en Etherscan (Sepolia), se pueden ver:

- **Todas las transacciones son visibles públicamente** sin necesidad de ser dueño o tener permiso. Cualquier persona con la dirección del contrato puede ver todas las interacciones.
- **Las direcciones que interactuaron con el contrato son completamente visibles**, incluyendo direcciones de envío, recepción y montos.
- En el caso guía, si los bancos usarían un contrato público como el de Sepolia, **un competidor podría ver el registro de morosos completo**. Esto se debe a que en una red pública, todos los datos存储在链上 son públicos y pueden ser inspeccionados por cualquier persona.

**Evidencia:** Las transacciones en Sepolia son completamente transparentes y pueden ser auditadas por cualquier usuario sin restricciones.

## Captura requerida

Aquí debe colocarse la captura de:

(las transacciones públicas de tu contrato en Etherscan, mostrando la dirección del contrato, las transacciones visibles y las direcciones que interactuaron)

#### Paso 4.2 — Tabla comparativa

| Dimensión | Ethereum (Sepolia) | Fabric (consorcio) |
|---|---|---|
| ¿Quién puede unirse como nodo? | Cualquier persona con hardware y conexión a internet | Solo organizaciones autorizadas por el consorcio |
| ¿Quién puede leer el ledger? | Cualquier persona con la dirección del contrato | Solo miembros del canal |
| Identidad de los participantes | Par de claves anónimo (dirección pública) | Certificado X.509 emitido por una CA reconocida |
| ¿Quién ordena las transacciones? | Validadores (PoS) seleccionados por stake | Ordering service (Raft o BFT) con nodos conocidos |
| Costo por transacción | Gas fee (variable según congestión) | Sin costo (no hay token ni gas) |
| ¿Datos visibles públicamente? | Sí, todos los datos存储在链上 son públicos | No, solo visibles para miembros del canal |
| Mecanismo de consenso | Proof of Stake (PoS) | Raft (CFT) o SmartBFT (BFT) |
| ¿Quién controla las reglas de la red? | Comunidad (EIPs, hard forks) | Gobernanza del consorcio (políticas on-chain) |

#### Paso 4.3 — El costo

**¿Por qué Fabric no necesita un token ni cobra gas por transacción?**

En Ethereum, el gas existe por varias razones fundamentales:

1. **Prevención del problema de la parada (Halting Problem):** Sin gas, un smart contract podría contener un loop infinito que bloquearía permanentemente la red. El gas actúa como un límite de computación que obliga a los desarrollantes a escribir código eficiente.

2. **Prevención de ataques DoS:** Sin costo por transacción, un atacante podría enviar millones de transacciones spam para sobrecargar la red y hacerla inoperable. El gas hace que estos ataques sean económicamente inviables.

3. **Incentivo a minadores/validadores:** El gas compensa a los participantes que ejecutan computación y mantienen la red segura.

**Cómo Fabric aborda estos problemas sin un mecanismo económico:**

1. **Control de acceso basado en identidad:** Al ser una red permissioned, solo los miembros autorizados pueden enviar transacciones. Un atacante no puede enviar spam porque necesitaría un certificado X.509 válido emitido por una CA reconocida.

2. **Gobernanza y políticas de endorsement:** Las políticas de endorsement limitan quién puede ejecutar transacciones y bajo qué condiciones. No se puede abusar del sistema sin el acuerdo de múltiples organizaciones.

3. **Confianza entre participantes:** Al ser conocidos y estar sujetos a un acuerdo de gobernanza, los participantes tienen incentivos reputacionales y legales para no abusar del sistema, eliminando la necesidad de incentivos económicos.

4. **Limitación de recursos a nivel de red:** Los administradores pueden implementar rate limiting y controles de acceso a nivel de infraestructura que no son posibles en redes públicas abiertas.

#### Afirmación para refutar: "Como Fabric no cobra gas y es más rápido, es superior a Ethereum para cualquier caso de uso empresarial"

Esta afirmación es **falsa**. Fabric no es superior para todos los casos de uso empresariales. Existen escenarios donde una red pública sería preferible:

**Contraejemplo: Tokenización de activos para inversión global**

Si una empresa quiere crear tokens de inversión accesibles para cualquier persona en el mundo (como un Security Token Offering), una red pública como Ethereum sería preferible porque:
- La liquidez proviene de la participación de miles de inversores anónimos
- La credibilidad se basa en la transparencia pública de la blockchain
- Los mercados descentralizados (DEXs) permiten el trading 24/7
- La verificación pública de transacciones genera confianza en inversores institucionales

En este caso, las ventajas de Fabric (privacidad, control de acceso) son desventajas, ya que se necesita exactamente lo contrario: apertura y transparencia pública.

---

### Parte 5 — Matriz de decisión

| Requerimiento empresarial | ¿Pública o Consorcio? | Justificación técnica (1 criterio concreto) |
|---|---|---|
| Registro de morosos entre 3 bancos (caso guía) | **Consorcio** | Requiere privacidad de datos financieros sensibles y control de acceso por identidad conocida |
| Token para recaudar fondos del público global | **Pública** | Necesita liquidez y accesibilidad para inversores anónimos en todo el mundo |
| Trazabilidad de una cadena de suministro entre socios conocidos | **Consorcio** | Los socios son conocidos y necesitan compartir datos privados sin exponerlos a competidores |
| Sistema de votación abierto verificable por cualquier ciudadano | **Pública** | Requiere transparencia pública para verificación independiente y credibilidad democrática |
| Compartir historiales médicos entre 5 hospitales de una red | **Consorcio** | Los datos médicos son altamente sensibles y regulados (HIPAA, GDPR); requieren confidencialidad estricta |
| Mercado de NFT abierto a cualquier artista | **Pública** | Necesita descentralización y accesibilidad global para artistas independientes |

**Regla general de decisión:**

Las dos o tres características que determinan si conviene consorcio o red pública son:

1. **Identidad de los participantes:** Si los participantes son conocidos y pueden ser identificados legalmente, consorcio. Si son anónimos o desconocidos, pública.

2. **Nivel de confidencialidad requerido:** Si los datos son sensibles, regulados o competitivamente sensibles, consorcio. Si la transparencia es una característica deseable, pública.

3. **Necesidad de descentralización abierta:** Si el sistema requiere participación pública abierta y verificación independiente, pública. Si el sistema opera entre un grupo cerrado y establecido de organizaciones, consorcio.

---

### Parte 6 — Reflexión final

#### 1. Control de escritura vs control de lectura

El caso guía tiene dos requisitos de seguridad: control de escritura (solo 2 de 3 bancos aprueban) y control de lectura (nadie más ve los datos). Analizando los resultados del laboratorio:

- **Control de escritura:** Un contrato inteligente en Ethereum **sí puede satisfacer** este requisito mediante modifiers que restrinjan quién puede ejecutar funciones. Por ejemplo, se puede implementar un patrón de multi-signature que requiera firmas de múltiples propietarios antes de ejecutar una transacción.

- **Control de lectura:** Es **imposible en una red pública por diseño**. Esto es un problema estructural, no de programación, porque en una blockchain pública como Ethereum, todos los datos almacenados en la blockchain son públicos y pueden ser leídos por cualquier nodo. Incluso si se encriptan los datos, la información almacenada en la blockchain puede ser descifrada con suficiente tiempo y poder computacional. La transparencia es una propiedad fundamental de las blockchains públicas diseñada para lograr consenso sin confianza, pero esto contradace directamente la privacidad de lectura.

Como observamos en Etherscan, todas las transacciones y datos存储在链上 son completamente visibles. No hay forma de implementar privacidad de lectura en el nivel de consenso de Ethereum.

#### 2. Umbral de tolerancia BFT vs PoS

En la Parte 2 calculé que el orderer BFT de 4 nodos tolera 1 nodo malicioso (f ≤ (4-1)/3 = 1). Ethereum en PoS resiste ataques mientras menos del 51% del stake sea malicioso.

**¿Por qué un consorcio de pocos nodos conocidos puede usar un umbral distinto (un tercio) al de una red pública de miles de validadores anónimos?**

La diferencia radica en el modelo de confianza:

- **En redes públicas (Ethereum):** Los validadores son anónimos y cualquier persona puede convertirse en validador con suficiente stake. No hay forma de conocer las intenciones reales de los validadores. Por eso se necesita un umbral más alto (51%) para garantizar la seguridad ante posibles colusiones o ataques Sybil.

- **En consorcios (Fabric):** Los participantes son conocidos, identificados legalmente y sujetos a acuerdos de gobernanza. La confianza no se basa en la cantidad de stake, sino en la identidad verificada y las relaciones comerciales existentes. Con un grupo pequeño y conocido de participantes, un umbral de un tercio es suficiente porque:
  - Los participantes tienen reputación y obligaciones legales
  - La colusión entre competidores es menos probable
  - Las consecuencias de comportamiento malicioso son identificables y sancionables

En resumen, la confianza entre identidades conocidas permite usar umbrales más bajos que la confianza entre actores anónimos.

#### 3. LTS vs versión más reciente en entornos empresariales

Fabric 2.5 sigue siendo la LTS de producción aunque Fabric 3.0 con BFT existe desde 2024. Esto es análogo a como las librerías de Ethereum a veces van por detrás del estándar W3C.

**¿Por qué una organización elegiría la versión LTS estable sobre la más reciente con más features?**

En un entorno empresarial que exige soporte a largo plazo, las organizaciones priorizan:

1. **Estabilidad y predecibilidad:** Una versión LTS ha sido probada extensivamente en producción por múltiples organizaciones. Las nuevas versiones pueden contener bugs o comportamientos inesperados que solo se descubren con el tiempo.

2. **Compatibilidad con ecosistema existente:** Las herramientas, SDKs, integraciones y conocimiento acumulado están optimizados para la versión LTS. Migrar a una nueva versión puede romper compatibilidad y requerir reentrenamiento del equipo.

3. **Soporte a largo plazo:** Las versiones LTS reciben parches de seguridad y correcciones de bugs por un período extendido. Las versiones más nuevas pueden tener ciclos de vida más cortos o ser reemplazadas rápidamente.

**Criterio de riesgo:** La decisión se guía por el principio de que "no se cambia lo que funciona". El riesgo de implementar una versión inmadura en producción (posibles bugs, inestabilidad, falta de documentación completa) supera el beneficio de las nuevas features. Las organizaciones prefieren esperar a que la nueva versión madure y sea adoptada ampliamente antes de migrar.

---

## Conclusiones

Este laboratorio demostró que la elección entre una red pública y una de consorcio depende fundamentalmente de los requisitos específicos del caso de uso:

1. **Las redes públicas** son ideales para casos que requieren transparencia, descentralización abierta y accesibilidad global. Su fortaleza es la confianza distribuida entre actores anónimos.

2. **Las redes de consorcio** son superiores para casos que requieren privacidad, control de acceso por identidad, y gobernanza entre organizaciones conocidas. Su fortaleza es la eficiencia y la confidencialidad en entornos empresariales.

3. **No existe una solución universalmente superior:** Cada modelo tiene trade-offs específicos. La arquitectura correcta depende de factores como la identidad de los participantes, los requisitos de confidencialidad, la necesidad de descentralización y el modelo de gobernanza.

4. **Hyperledger Fabric ofrece arquitecturas flexibles:** Con su modelo de canales, MSP y políticas de endorsement, Fabric permite diseñar soluciones que se ajustan a requisitos empresariales complejos sin comprometer la seguridad ni la privacidad.

---

## Reflexión Final

Este laboratorio me permitió entender que la tecnología blockchain no es una solución de talla única. Al modelar la red de consorcio y evaluar las políticas de endorsement, pude ver cómo Fabric aborda problemas específicos de privacidad y control de acceso que Ethereum no puede resolver por diseño. La comparación directa con Etherscan mostró claramente las limitaciones de las redes públicas para casos empresariales sensibles. Lo más valioso fue comprender que la elección de arquitectura debe guarse por los requisitos del negocio, no por tendencias tecnológicas.

---

## Declaración de Uso de IA

Para la elaboración de este reporte se utilizó inteligencia artificial (modelo de lenguaje) como herramienta de apoyo para:
- Investigación y síntesis de documentación oficial de Hyperledger Fabric
- Análisis de resultados del evaluador de políticas de endorsement
- Redacción y estructuración del contenido del reporte
- Generación de explicaciones técnicas basadas en fuentes documentadas

Todo el contenido ha sido revisado, validado y adaptado a los requisitos específicos del laboratorio.

---

## Capturas Requeridas

## Captura requerida

Aquí debe colocarse la captura de:

(las transacciones públicas de tu contrato en Etherscan, mostrando la dirección del contrato, las transacciones visibles y las direcciones que interactuaron)

## Captura requerida

Aquí debe colocarse la captura de:

(la salida completa de la ejecución de `node evaluar-politica.js` mostrando las tres políticas y todos los escenarios evaluados)

## Captura requerida

Aquí debe colocarse la captura de:

(el diagrama del flujo execute-order-validate con las fases anotadas, preferiblemente como imagen generada con herramienta de diagramación)
