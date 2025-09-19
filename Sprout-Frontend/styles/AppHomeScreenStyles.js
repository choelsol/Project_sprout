import { StyleSheet } from 'react-native';


const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#4C9923',
    height: 77,
    borderRadius: 38,
    marginHorizontal: 3,
    marginBottom: 25,
    paddingHorizontal: 9,
    paddingTop: 18,
    paddingBottom: 20,
    position: 'absolute',
    bottom: 0,
    left: 33,
    right: 33,
    elevation: 0,
    zIndex: 0,
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIcon: {
    width: 35,
    height: 35,
    transform: [{ scale: 1.1 }],
  },
  activeTabBox: {
    backgroundColor: '#32720F',
    borderRadius: 35,
    height: 60,
    bottom: 10,
    padding: 2,
  },
});

export default styles;