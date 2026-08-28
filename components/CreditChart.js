import React from 'react';
import AS from '../styles';
import {Dimensions, ActivityIndicator, View} from 'react-native';
import {LineChart, BarChart} from 'react-native-chart-kit';

function getDaysInMonth() {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
}

const CreditChart = ({data, fetching}) => {

    let chartData;
    if(data.length > 0) {
        if(data.length < 5) {
            
        }

        chartData = {
            labels: data.map(k => k.date),
            datasets: [
                {
                    data: data.map(k => (parseFloat(k.amount) / 1000))
                }
            ]
        }
    } else {
        chartData = {
            labels: [],
            datasets: [
                {
                    data: []
                }
            ]
        }        
    }

    return data.length > 0 && (
        <View style={styles.container}>
            {fetching ? (
                <View style={[AS.container, AS.centered]}>
                    <ActivityIndicator color="white" animating={true} size="large" />
                </View>
            ) : (
                <BarChart
                    data={chartData}
                    width={Dimensions.get("window").width - 50} // from react-native
                    height={180}
                    yAxisLabel="DA "
                    yAxisSuffix="k"
                    chartConfig={{
                        backgroundColor: AS.colors.primary,
                        backgroundGradientFrom: AS.colors.primary,
                        backgroundGradientTo: AS.colors.primary,
                        decimalPlaces: 2, // optional, defaults to 2dp
                        color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                        labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                        style: {
                            borderRadius: 16
                        },
                        propsForDots: {
                            r: "6",
                            strokeWidth: "2",
                            stroke: "#45B2A8"
                        },
                        barRadius: 10,
                        barPercentage: 0.5
                    }}
                    fromZero={true}
                    bezier
                    style={{
                        marginVertical: 8,
                        paddingLeft: 10,
                        borderRadius: 16
                    }}
                />
            )}
        </View>
    );
};

export default CreditChart;

const styles = {
    container: {
        height: 200
    }
};