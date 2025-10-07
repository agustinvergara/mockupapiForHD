from flask import Flask, jsonify, request
from flask_cors import CORS
import jwt
import datetime

app = Flask(__name__)
CORS(app)

# Base de datos y datos de prueba en memoria
db_master = {
    '123456-12': {
        "CIF": "123456",
        "Mes": 12,
        "Nombre_del_cliente": "Juan Perez S.A.",
        "Pais": "PA",
        "Cliente_Existente": "Sí",
        "Branch": "Sucursal X",
        "Codigo_Oficial": "ABC",
        "Oficial_Secundario": "DEF",
        "Tipo_de_financiamiento": "Línea de Crédito",
        "Forma_de_Pago": "Transferencia",
        "Fondeador": "Fondo Internacional",
        "Tipo_de_Cliente": "Corporativo",
        "Componente_de_Género": "Hombre",
        "Tipo_de_Plan_1": "Cuota Fija",
        "Ciclo_1": "Mensual",
        "M_Cuota_1": 1500.00,
        "Tipo_de_Plan_2": "",
        "Ciclo_2": "",
        "M_Cuota_2": 0,
        "Tipo_de_Plan_3": "",
        "Ciclo_3": "",
        "M_Cuota_3": 0,
        "D1_Componente": "Ambiental",
        "D1_Subcategoria": "Eficiencia",
        "D1_Codigo": "AX1",
        "D1_Utilizado": 50000.00,
        "D2_Componente": "",
        "D2_Subcategoria": "",
        "D2_Codigo": "",
        "D2_Utilizado": 0,
        "D3_Componente": "",
        "D3_Subcategoria": "",
        "D3_Codigo": "",
        "D3_Utilizado": 0,
        "Pago_de_Gastos_Legales": 250.00
    }
}

db_corta = {
    '123456-1': {
        "CIF": "123456",
        "Secuencia": 1,
        "Cod_Producto": "PROD-A",
        "Monto_préstamo": 50000.00,
        "Monto_Acreditar": 50000.00,
        "Tipo_Tasa": "Fija",
        "Tasa_Interes_Fija": 8.50,
        "Tasa_Interes_Indexada": "",
        "Spread": 0,
        "Tasa_Mínima": 0,
        "FECI": "Aplica",
        "No_cobro_de_Feci": "No",
        "Tipo_Comisión": "Porcentaje",
        "Comision_Fija": 0,
        "Comisión__P": 1.5,
        "Docs_Notaria": 200,
        "Conf_Doc_Legal": 50,
        "Timbre": "N/A",
        "No_Cobro_Notaria": "No",
        "Terminos": "Términos estándar del contrato de préstamo",
        "Forma_Pago": "Transferencia",
        "Instr_des": 0,
        "Numero_cuenta": 100012345,
        "Nombre_Beneficiario": "Juan Perez S.A.",
        "C1_F_Revision__Tasa": "N/A",
        "C2_F_Revision__Tasa": "N/A",
        "C3_F_Revision__Tasa": "N/A",
        "C1_Fecha_Valor": "2025-01-01",
        "C2_Fecha_Valor": "",
        "C3_Fecha_Valor": "",
        "C1_Fech__plan_de_pago": "2025-01-31",
        "C2_Fech__plan_de_pago": "",
        "C3_Fech__plan_de_pago": "",
        "Elaborador_pór": "Admin User",
        "Aurotizado_por": "Super Admin",
        "Pais_Riesgo": "ALB",
        "Tipo_Documento": "Préstamo",
        "Debito_Gasto": "99999",
        "C1_F_VEN": "2026-01-01",
        "C2_F_VEN": "",
        "C3_F_VEN": "",
        "Comentarios": "Registro de prueba para HD_CORTA."
    }
}

hd_master_template = {
    "CIF": "",
    "Mes": 0,
    "Nombre_del_cliente": "",
    "Pais": "",
    "Cliente_Existente": "",
    "Branch": "",
    "Codigo_Oficial": "",
    "Oficial_Secundario": "",
    "Tipo_de_financiamiento": "",
    "Forma_de_Pago": "",
    "Fondeador": "",
    "Tipo_de_Cliente": "",
    "Componente_de_Género": "",
    "Tipo_de_Plan_1": "",
    "Ciclo_1": "",
    "M_Cuota_1": 0.0,
    "Tipo_de_Plan_2": "",
    "Ciclo_2": "",
    "M_Cuota_2": 0.0,
    "Tipo_de_Plan_3": "",
    "Ciclo_3": "",
    "M_Cuota_3": 0.0,
    "D1_Componente": "",
    "D1_Subcategoria": "",
    "D1_Codigo": "",
    "D1_Utilizado": 0.0,
    "D2_Componente": "",
    "D2_Subcategoria": "",
    "D2_Codigo": "",
    "D2_Utilizado": 0.0,
    "D3_Componente": "",
    "D3_Subcategoria": "",
    "D3_Codigo": "",
    "D3_Utilizado": 0.0,
    "Pago_de_Gastos_Legales": 0.0
}

hd_corta_template = {
    "CIF": "",
    "Secuencia": 0,
    "Cod_Producto": "",
    "Monto_préstamo": 0.0,
    "Monto_Acreditar": 0.0,
    "Tipo_Tasa": "",
    "Tasa_Interes_Fija": 0.0,
    "Tasa_Interes_Indexada": "",
    "Spread": 0.0,
    "Tasa_Mínima": 0.0,
    "FECI": "",
    "No_cobro_de_Feci": "",
    "Tipo_Comisión": "",
    "Comision_Fija": 0.0,
    "Comisión__P": 0.0,
    "Docs_Notaria": 0.0,
    "Conf_Doc_Legal": 0.0,
    "Timbre": "",
    "No_Cobro_Notaria": "",
    "Terminos": "",
    "Forma_Pago": "",
    "Instr_des": 0,
    "Numero_cuenta": 0,
    "Nombre_Beneficiario": "",
    "C1_F_Revision__Tasa": "", "C2_F_Revision__Tasa": "", "C3_F_Revision__Tasa": "",
    "C1_Fecha_Valor": "", "C2_Fecha_Valor": "", "C3_Fecha_Valor": "",
    "C1_Fech__plan_de_pago": "", "C2_Fech__plan_de_pago": "", "C3_Fech__plan_de_pago": "",
    "Elaborador_pór": "",
    "Aurotizado_por": "",
    "Pais_Riesgo": "",
    "Tipo_Documento": "",
    "Debito_Gasto": "",
    "C1_F_VEN": "", "C2_F_VEN": "", "C3_F_VEN": "",
    "Comentarios": ""
}

def generate_jwt(username):
    now = datetime.datetime.now(datetime.timezone.utc)
    payload = {
        'sub': username,
        'exp': now + datetime.timedelta(minutes=30),
        'iat': now
    }
    return jwt.encode(payload, 'your-super-secret-key', algorithm='HS256')

@app.route('/api/ActiveDirectory/ValidateUser', methods=['POST'])
def login_user():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    if username == 'admin' and password == 'password':
        token = generate_jwt(username)
        return jsonify({'token': token}), 200
    else:
        return jsonify({'message': 'Credenciales inválidas o no autorizadas.'}), 401

@app.route('/api/HD_CORTA', methods=['POST'])
def create_corta():
    data = request.json
    cif = data.get('CIF')
    secuencia = data.get('Secuencia')
    if not cif or not secuencia:
        return jsonify({'message': 'CIF y Secuencia son requeridos.'}), 400
    key = f'{cif}-{secuencia}'
    db_corta[key] = data
    new_record = hd_corta_template.copy()
    new_record.update(data)
    db_corta[key] = new_record
    return jsonify({'message': 'Registro creado exitosamente', 'key': key}), 201

@app.route('/api/HD_MASTER', methods=['POST'])
def create_master():
    data = request.json
    cif = data.get('CIF')
    mes = data.get('Mes')
    if not cif or not mes:
        return jsonify({'message': 'CIF y Mes son requeridos.'}), 400
    key = f'{cif}-{mes}'
    db_master[key] = data
    new_record = hd_master_template.copy()
    new_record.update(data)
    db_master[key] = new_record
    return jsonify({'message': 'Registro creado exitosamente', 'key': key}), 201

# Endpoint para listar meses de un CIF
@app.route('/api/HD_MASTER/cif/<cif>/meses', methods=['GET'])
def get_master_meses(cif):
    meses = sorted(list(set(rec['Mes'] for rec in db_master.values() if rec.get('CIF') == cif)))
    return jsonify(meses)

# Endpoint para obtener un registro HD_MASTER
@app.route('/api/HD_MASTER/cif/<cif>/mes/<mes>', methods=['GET'])
def get_master_record(cif, mes):
    key = f'{cif}-{mes}'
    record = db_master.get(key)
    if record:
        return jsonify(record)
    return jsonify({'message': 'Registro no encontrado'}), 404

# Endpoint para listar secuencias de un CIF
@app.route('/api/HD_CORTA/cif/<cif>/secuencias', methods=['GET'])
def get_corta_secuencias(cif):
    secuencias = sorted(list(set(rec['Secuencia'] for rec in db_corta.values() if rec.get('CIF') == cif)))
    return jsonify(secuencias)

# Endpoint para obtener un registro HD_CORTA
@app.route('/api/HD_CORTA/cif/<cif>/secuencia/<secuencia>', methods=['GET'])
def get_corta_record(cif, secuencia):
    key = f'{cif}-{secuencia}'
    record = db_corta.get(key)
    if record:
        return jsonify(record)
    return jsonify({'message': 'Registro no encontrado'}), 404

# Endpoints de actualización (PUT)
@app.route('/api/HD_MASTER/<key>', methods=['PUT'])
def update_master(key):
    if key not in db_master:
        return jsonify({'message': 'Registro no encontrado'}), 404
    data = request.json
    db_master[key].update(data)
    return jsonify({'message': 'Registro actualizado exitosamente'}), 200

@app.route('/api/HD_CORTA/<key>', methods=['PUT'])
def update_corta(key):
    if key not in db_corta:
        return jsonify({'message': 'Registro no encontrado'}), 404
    data = request.json
    db_corta[key].update(data)
    return jsonify({'message': 'Registro actualizado exitosamente'}), 200

# Endpoint de datos combinados
@app.route('/api/combined/<cif>/<mes>/<secuencia>', methods=['GET'])
def get_combined_data(cif, mes, secuencia):
    master_key = f'{cif}-{mes}'
    corta_key = f'{cif}-{secuencia}'

    master_rec = db_master.get(master_key)
    corta_rec = db_corta.get(corta_key)

    if not master_rec or not corta_rec:
        return jsonify({'message': 'Datos combinados no encontrados'}), 404
    
    combined_data = {
        'hdCorta': corta_rec,
        'hdMaster': master_rec,
        'combined': {
            'formaPago': corta_rec.get('Forma_Pago'),
            'gastosLegales': master_rec.get('Pago_de_Gastos_Legales'),
            'comentarios': corta_rec.get('Comentarios')
        }
    }
    return jsonify(combined_data)

if __name__ == '__main__':
    app.run(debug=True)