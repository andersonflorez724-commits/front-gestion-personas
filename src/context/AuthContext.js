import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
const AuthContext = createContext(null)

export default function AuthProvider({children}) {
    const [token, setToken] = useState('')
    const [cargandoSesion, setCargandoSesion]=useState(true)
    const inisiarSesion = async (token)=>{
        setToken(token)
        await AsyncStorage.setItem('@token', token)
    }
    const cerrarSesion = async ()=>{
        setToken(null)
        await AsyncStorage.removeItem('@token')
    }
    useEffect(()=>{
        (async ()=>{
            try {
                const guardado = await AsyncStorage.getItem('@token')
                if(guardado){
                    setToken(guardado)
                }
            } catch (error) {
                alert(error)
            }finally{
                setCargandoSesion(false)
            }
        })()
    }, [])
    return(
        <AuthContext.Provider value={{token, inisiarSesion, cerrarSesion, cargandoSesion}}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth(){
    return useContext(AuthContext)
}