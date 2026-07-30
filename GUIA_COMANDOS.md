# Guía de Comandos — Laboratorio Blockchain Privadas: Consorcio vs. Red Pública

---

## 1. Ancla de Sesión

### Nombre
Ancla de Sesión del Laboratorio

### Comando
```bash
mkdir -p ~/lab-fabric && cd ~/lab-fabric && echo "SESION: $(date '+%Y%m%d_%H%M%S') | NODE: $(node --version) | HOST: $(hostname) | USUARIO: $(whoami) | PID: $$" | tee sesion.txt
```

### ¿Qué hace?
Crea un directorio `lab-fabric` en el home del usuario (si no existe), se desplaza a ese directorio, y genera un archivo `sesion.txt` con información de la sesión actual que incluye: fecha/hora, versión de Node.js, nombre del host, usuario actual y PID del proceso.

### ¿Por qué se ejecutó?
Es el primer paso del laboratorio y serve como "ancla de sesión" para certificar cuándo y dónde se realizó el trabajo. El laboratorio indica que las entregas sin este valor son inválidas.

### Resultado esperado
Un archivo `sesion.txt` creado en `~/lab-fabric/` con una línea de texto que contiene los datos de la sesión. En Windows, el comando equivalente sería:
```powershell
mkdir -p ~/lab-fabric; cd ~/lab-fabric; echo "SESION: $(Get-Date -Format 'yyyyMMdd_HHmmss') | NODE: $(node --version) | HOST: $env:COMPUTERNAME | USUARIO: $env:USERNAME | PID: $PID" | Tee-Object sesion.txt
```

### Posibles errores
- `node: command not found` si Node.js no está instalado o no está en el PATH
- Permisos insuficientes para crear directorios en la ruta especificada

### Cómo solucionarlos
- Instalar Node.js 18+ desde https://nodejs.org y asegurar que esté en el PATH del sistema
- Ejecutar el terminal con permisos de administrador si es necesario

---

## 2. Crear red-consorcio.json

### Nombre
Modelado de la Red de Consorcio

### Comando
```bash
# Crear el archivo red-consorcio.json usando herramientas de edición o terminal
# En Windows con PowerShell:
@"
{
  "consorcio": "RegistroMorosos",
  "organizaciones": [
    {
      "nombre": "BancoAzulMSP",
      "tipo": "peer",
      "ca": "ca.bancoazul.example.com",
      "peers": ["peer0.bancoazul", "peer1.bancoazul"],
      "rol": "Endorser + Committer"
    },
    {
      "nombre": "BancoRojoMSP",
      "tipo": "peer",
      "ca": "ca.bancorojo.example.com",
      "peers": ["peer0.bancorojo", "peer1.bancorojo"],
      "rol": "Endorser + Committer"
    },
    {
      "nombre": "BancoVerdeMSP",
      "tipo": "peer",
      "ca": "ca.bancoverde.example.com",
      "peers": ["peer0.bancoverde", "peer1.bancoverde"],
      "rol": "Endorser + Committer"
    },
    {
      "nombre": "OrdenadorMSP",
      "tipo": "orderer",
      "ca": "ca.ordenador.example.com",
      "nodos": ["orderer0", "orderer1", "orderer2", "orderer3"],
      "consenso": "BFT (SmartBFT)",
      "rol": "Ordering Service"
    }
  ],
  "canales": [
    {
      "nombre": "canal-morosos",
      "miembros": ["BancoAzulMSP", "BancoRojoMSP", "BancoVerdeMSP"],
      "descripcion": "Libro mayor privado del registro de morosos"
    }
  ]
}
"@ | Out-File -Encoding utf8 red-consorcio.json
```

### ¿Qué hace?
Crea un archivo JSON que modela la arquitectura de la red de consorcio con:
- 3 organizaciones peer (los tres bancos)
- 1 organización orderer (el servicio de ordenamiento)
- 1 canal privado (canal-morosos)

### ¿Por qué se ejecutó?
Es el Paso 2.1 del laboratorio que requiere modelar la red del consorcio con los tres bancos del caso guía.

### Resultado esperado
Un archivo `red-consorcio.json` válido con la estructura JSON que define la red.

### Posibles errores
- Errores de sintaxis JSON (falta de comas, corchetes desbalanceados)
- Problemas de codificación de caracteres especiales

### Cómo solucionarlos
- Validar la sintaxis JSON con un validador online o con `node -e "JSON.parse(require('fs').readFileSync('red-consorcio.json'))"`
- Usar codificación UTF-8 al escribir el archivo

---

## 3. Crear evaluar-politica.js

### Nombre
Evaluador de Políticas de Endorsement

### Comando
```bash
# Crear el archivo evaluar-politica.js usando herramientas de edición
# El archivo contiene el evaluador de políticas con tres políticas:
# 1. OutOf(2, Azul, Rojo, Verde)
# 2. AND(los tres)
# 3. Personalizada: AND(Azul, OR(Rojo, Verde))
```

### ¿Qué hace?
Crea un archivo JavaScript que implementa un evaluador simplificado de políticas de endorsement estilo Fabric. El evaluador soporta operadores AND, OR y OutOf, y prueba múltiples escenarios con tres políticas diferentes.

### ¿Por qué se ejecutó?
Es el Paso 3.2 del laboratorio que requiere implementar un evaluador de políticas y el Paso 3.3 que requiere diseñar una política personalizada.

### Resultado esperado
Un archivo `evaluar-politica.js` ejecutable que contiene:
- La función `evaluar()` para evaluar políticas
- Tres políticas de prueba
- Múltiples escenarios de prueba para cada política

### Posibles errores
- Errores de sintaxis JavaScript
- Referencias a variables no definidas

### Cómo solucionarlos
- Ejecutar `node --check evaluar-politica.js` para verificar sintaxis
- Revisar que todas las variables estén definidas antes de usarse

---

## 4. Ejecutar el Evaluador de Políticas

### Nombre
Ejecución del Evaluador de Políticas de Endorsement

### Comando
```bash
node evaluar-politica.js
```

### ¿Qué hace?
Ejecuta el script JavaScript que evalúa las tres políticas de endorsement contra múltiples escenarios de prueba. Muestra en la consola el resultado de cada escenario (APROBADA o RECHAZADA).

### ¿Por qué se ejecutó?
Es la evidencia obligatoria del laboratorio que demuestra el funcionamiento de las políticas de endorsement. La salida debe documentarse en el reporte.

### Resultado esperado
```
=== POLÍTICA 1: OutOf(2, Azul, Rojo, Verde) ===

RECHAZADA | Solo Banco Azul firma
           firmas: [BancoAzulMSP.member]

APROBADA  | Azul y Rojo firman
           firmas: [BancoAzulMSP.member, BancoRojoMSP.member]

APROBADA  | Los tres bancos firman
           firmas: [BancoAzulMSP.member, BancoRojoMSP.member, BancoVerdeMSP.member]

APROBADA  | Rojo y Verde firman
           firmas: [BancoRojoMSP.member, BancoVerdeMSP.member]

RECHAZADA | Nadie firma
           firmas: [ninguna]

RECHAZADA | Un externo intenta firmar
           firmas: [BancoAzulMSP.member, HackerMSP.member]

=== POLÍTICA 2: AND(los tres) ===

RECHAZADA | Azul y Rojo firman
           firmas: [BancoAzulMSP.member, BancoRojoMSP.member]

APROBADA  | Los tres bancos firman
           firmas: [BancoAzulMSP.member, BancoRojoMSP.member, BancoVerdeMSP.member]

RECHAZADA | Rojo y Verde firman
           firmas: [BancoRojoMSP.member, BancoVerdeMSP.member]

=== POLÍTICA 3: Personalizada — AND(Azul, OR(Rojo, Verde)) ===

RECHAZADA | Solo Azul firma (falta otro banco)
           firmas: [BancoAzulMSP.member]

APROBADA  | Azul y Rojo firman
           firmas: [BancoAzulMSP.member, BancoRojoMSP.member]

APROBADA  | Azul y Verde firman
           firmas: [BancoAzulMSP.member, BancoVerdeMSP.member]

APROBADA  | Los tres bancos firman
           firmas: [BancoAzulMSP.member, BancoRojoMSP.member, BancoVerdeMSP.member]

RECHAZADA | Rojo y Verde firman (falta Azul)
           firmas: [BancoRojoMSP.member, BancoVerdeMSP.member]

RECHAZADA | Solo Rojo firma
           firmas: [BancoRojoMSP.member]

RECHAZADA | Nadie firma
           firmas: [ninguna]

RECHAZADA | Azul + externo (HackerMSP)
           firmas: [BancoAzulMSP.member, HackerMSP.member]
```

### Posibles errores
- `node: command not found` si Node.js no está instalado
- `SyntaxError` si hay errores en el script
- `ReferenceError` si las variables no están definidas

### Cómo solucionarlos
- Verificar que Node.js esté instalado: `node --version`
- Revisar la sintaxis del script con `node --check evaluar-politica.js`
- Corregir cualquier error de referencia en el código

---

## 5. Investigación en Documentación Oficial

### Nombre
Acceso a Documentación de Hyperledger Fabric

### Comando
```bash
# No es un comando del sistema, sino acceso a documentación web
# URLs consultadas:
# https://hyperledger-fabric.readthedocs.io/en/release-2.5/whatis.html
# https://hyperledger-fabric.readthedocs.io/en/release-2.5/membership/membership.html
# https://hyperledger-fabric.readthedocs.io/en/release-2.5/channels.html
# https://hyperledger-fabric.readthedocs.io/en/release-2.5/orderer/ordering_service.html
```

### ¿Qué hace?
Accede a la documentación oficial de Hyperledger Fabric para investigar los cuatro pilares de una red de consorcio:
1. Permissioned vs permissionless
2. MSP (Membership Service Provider)
3. Canales (channels)
4. Ordering service

### ¿Por qué se ejecutó?
Es la Parte 1 del laboratorio que requiere investigar en la documentación oficial antes de modelar la red.

### Resultado esperado
Información técnica sobre:
- Qué significa "permissioned" y qué componente decide quién puede participar (MSP)
- Qué es un MSP y su relación con la CA
- Por qué los canales proporcionan privacidad
- Qué es el ordering service y la diferencia entre Raft y SmartBFT

### Posibles errores
- Errores 404 si las URLs no son correctas
- Problemas de conexión a internet
- Contenido dinámico que no se carga completamente

### Cómo solucionarlos
- Verificar las URLs en la documentación oficial
- Verificar la conexión a internet
- Usar herramientas de respaldo como búsquedas web

---

## 6. Validación de Archivos

### Nombre
Verificación de Archivos Creados

### Comando
```bash
# Verificar que los archivos existen y son válidos
ls -la red-consorcio.json evaluar-politica.js REPORTE.md GUIA_COMANDOS.md

# Verificar sintaxis JSON
node -e "JSON.parse(require('fs').readFileSync('red-consorcio.json', 'utf8')); console.log('JSON válido')"

# Verificar sintaxis JavaScript
node --check evaluar-politica.js && echo "JavaScript válido"
```

### ¿Qué hace?
Verifica que todos los archivos requeridos existan, tengan contenido y sean válidos sintácticamente.

### ¿Por qué se ejecutó?
Es una buena práctica para asegurar que todos los entregables estén correctos antes de finalizar el laboratorio.

### Resultado esperado
```
-rw-r--r-- 1 usuario usuario  1234 jul 29 12:00 GUIA_COMANDOS.md
-rw-r--r-- 1 usuario usuario   567 jul 29 12:00 REPORTE.md
-rw-r--r-- 1 usuario usuario  2345 jul 29 12:00 evaluar-politica.js
-rw-r--r-- 1 usuario usuario   890 jul 29 12:00 red-consorcio.json
JSON válido
JavaScript válido
```

### Posibles errores
- Archivos no encontrados
- Errores de sintaxis en JSON o JavaScript
- Permisos de lectura insuficientes

### Cómo solucionarlos
- Verificar que los archivos se crearon en el directorio correcto
- Corregir errores de sintaxis
- Verificar permisos de archivos

---

## 7. Consulta a Etherscan (Sepolia)

### Nombre
Observación de Transacciones Públicas

### Comando
```bash
# No es un comando del sistema, sino una acción manual
# Abrir navegador y dirigirse a:
# https://sepolia.etherscan.io/address/TU_DIRECCION
# Navegar a la pestaña de "Transactions"
# Observar todas las transacciones visibles
# Observar las direcciones que interactuaron con el contrato
```

### ¿Qué hace?
Accede a Etherscan (explorador de bloques de Sepolia) para observar las transacciones públicas de un contrato inteligente desplegado en la red de prueba.

### ¿Por qué se ejecutó?
Es la Parte 4.1 del laboratorio que requiere contrastar directamente la privacidad del libro mayor entre Fabric y una red pública.

### Resultado esperado
- Todas las transacciones del contrato son visibles sin restricciones
- Las direcciones de las cuentas que interactuaron son completamente visibles
- Los datos de las transacciones (montos, parámetros) son públicos
- No se requiere autenticación ni permisos para ver la información

### Posibles errores
- El contrato no existe o la dirección es incorrecta
- Problemas de conexión a internet
- Sepolia puede estar congestionado o experimentar problemas

### Cómo solucionarlos
- Verificar la dirección del contrato en el archivo de configuración del proyecto
- Verificar la conexión a internet
- Esperar y reintentar si hay problemas de red

---

## Comandos Adicionales de Referencia

### Validación de Node.js

```bash
node --version
# Muestra: v18.x.x o superior
# ¿Qué hace?: Verifica la versión de Node.js instalada
# ¿Por qué?: El laboratorio requiere Node.js 18+
```

### Listado de Archivos

```bash
ls -la
# Muestra todos los archivos del directorio actual con detalles
# ¿Qué hace?: Lista archivos con permisos, tamaño y fecha
# ¿Por qué?: Para verificar que todos los archivos fueron creados correctamente
```

### Contenido de Archivos

```bash
cat red-consorcio.json
# Muestra el contenido del archivo JSON
# ¿Qué hace?: Imprime el contenido completo del archivo
# ¿Por qué?: Para verificar que el JSON se creó correctamente

cat evaluar-politica.js
# Muestra el contenido del script JavaScript
# ¿Qué hace?: Imprime el contenido completo del script
# ¿Por qué?: Para verificar la implementación del evaluador
```

### Ejecución de Node.js con Verificación

```bash
node -e "require('./evaluar-politica.js')"
# Ejecuta el script y muestra la salida
# ¿Qué hace?: Importa y ejecuta el módulo
# ¿Por qué?: Alternativa para ejecutar el evaluador

node --check evaluar-politica.js
# Verifica la sintaxis sin ejecutar
# ¿Qué hace?: Valida la sintaxis JavaScript
# ¿Por qué?: Para encontrar errores antes de ejecutar
```

### Creación de Directorio

```bash
mkdir -p lab-fabric
# Crea el directorio lab-fabric si no existe
# ¿Qué hace?: Crea directorio de forma recursiva
# ¿Por qué?: Para establecer el directorio de trabajo del laboratorio
```

---

## Resumen de Archivos Generados

| Archivo | Descripción | Tamaño Aprox. |
|---------|-------------|---------------|
| `red-consorcio.json` | Modelo de la red de consorcio con los tres bancos | ~1 KB |
| `evaluar-politica.js` | Evaluador de políticas de endorsement con 3 políticas | ~3 KB |
| `REPORTE.md` | Reporte completo del laboratorio | ~15 KB |
| `GUIA_COMANDOS.md` | Esta guía de comandos | ~8 KB |
| `sesion.txt` | Ancla de sesión con datos del laboratorio | ~100 B |

---

## Notas Importantes

1. **Versión de Node.js:** El laboratorio requiere Node.js 18 o superior. Verificar con `node --version`.

2. **Plataforma:** Los comandos están escritos para ser ejecutados en Windows (PowerShell). Para Linux/macOS, los comandos de bash son equivalentes.

3. **Documentación:** Las URLs de documentación de Hyperledger Fabric pueden cambiar entre versiones. Si una URL no funciona, buscar en https://hyperledger-fabric.readthedocs.io/

4. **Etherscan:** Para observar las transacciones del contrato, se necesita la dirección del contrato desplegado en Sepolia de laboratorios anteriores.

5. **Capturas:** El laboratorio solicita capturas de pantalla que deben ser tomadas manualmente durante la ejecución.
