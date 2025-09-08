import {View, Text, FlatList} from 'react-native'
import {SafeAreaView} from "react-native-safe-area-context";
import cn from "clsx";
import CustomButton from "@/components/CustomButton";
const Cart = () => {
    const totalItems=10

    return (
<View>
<Text>Cart : {totalItems}</Text>

</View>
    )
}
export default Cart
