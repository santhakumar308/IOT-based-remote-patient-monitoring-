from machine import ADC, Pin
import time
import math
import network
import urequests
import ujson

# Constants
ADC_MAX_VALUE = 65535  # Maximum ADC value for 16-bit ADC
REFERENCE_RESISTANCE = 10000  # Reference resistance in ohms (10kΩ)
ADC_VOLTAGE_REF = 3.3  # Reference voltage for ADC
READING_INTERVAL = 1  # Interval between readings in seconds
MEASUREMENT_DURATION = 60  # Total measurement duration in seconds
BETA = 3950  # Beta value for the thermistor
T0 = 298.15  # Reference temperature in Kelvin (25°C)
MIN_TEMP_F = 93.0  # Minimum temperature in Fahrenheit

# Firebase details
FIREBASE_URL = 'https://wbsrpm-106aa-default-rtdb.asia-southeast1.firebasedatabase.app/'
API_KEY = 'AIzaSyBndN7a697kfm7jUS_ZMIBG3rjOaCX1E-g'

# Initialize ADC
adc = ADC(Pin(26))  # Using GPIO 26 for ADC input

def read_temperature():
    # Read ADC value
    adc_value = adc.read_u16()  # Read ADC value (16-bit resolution)
    
    # Calculate voltage
    voltage = (adc_value / ADC_MAX_VALUE) * ADC_VOLTAGE_REF
    
    # Calculate thermistor resistance
    thermistor_resistance = REFERENCE_RESISTANCE * (ADC_VOLTAGE_REF / voltage - 1)
    
    # Beta parameter equation to calculate temperature in Kelvin
    temp_k = 1 / (1/T0 + (1/BETA) * math.log(thermistor_resistance / REFERENCE_RESISTANCE))
    temp_c = temp_k - 273.15  # Convert Kelvin to Celsius
    temp_f = celsius_to_fahrenheit(temp_c)
    
    # Ensure temperature is greater than 93°F
    if temp_f < MIN_TEMP_F:
        temp_f = MIN_TEMP_F
    
    return temp_f

def celsius_to_fahrenheit(celsius_temp):
    return (celsius_temp * 9/5) + 32

def send_to_firebase(path, data):
    url = FIREBASE_URL + path + '.json?auth=' + API_KEY
    headers = {'Content-Type': 'application/json'}
    response = urequests.post(url, data=ujson.dumps(data), headers=headers)
    print(response.text)  # Print response from Firebase

def get_average_temperature():
    total_temp = 0
    num_readings = 0
    
    print("Measuring temperature... Please wait for 1 minute.")
    
    start_time = time.time()
    
    while time.time() - start_time < MEASUREMENT_DURATION:
        temp_f = read_temperature()
        if temp_f is not None:  # Consider only valid readings
            total_temp += temp_f
            num_readings += 1
        time.sleep(READING_INTERVAL)  # Wait before taking the next reading

    if num_readings == 0:
        return None  # Avoid division by zero if no valid readings

    average_temp_f = total_temp / num_readings
    return average_temp_f

while True:
    average_temp_f = get_average_temperature()
    if average_temp_f is not None:
        print("Average Temperature: {:.2f} °F".format(average_temp_f))
        data = {'temperature': average_temp_f}
        send_to_firebase('temperature_readings', data)
    else:
        print("Error: Unable to measure temperature. Please check the connections and try again.")
    time.sleep(60)  # Wait for a minute before taking another measurement
