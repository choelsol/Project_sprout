import { StyleSheet } from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#77CB4A' },
  contentBox: {
    flex: 1,
    justifyContent: 'center',
    marginTop: hp('10%'),
    marginBottom: hp('2%'),
    bottom: hp('5%'),
    marginHorizontal: wp('2%'),
    borderRadius: wp('12%'),
    backgroundColor: '#4C9923',
    padding: wp('2%'),
    maxHeight: hp('77%'),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  noResultsImage: {
    top: hp('10%'),
    width: wp('62%'),
    height: wp('46%'),
    alignSelf: 'center',
    marginTop: 20,
  },
  resultsBox: {
    flex: 2,
    justifyContent: 'center',
    backgroundColor: '#235C1F',
    borderRadius: wp('12%'),
    padding: wp('3%'),
    marginTop: hp('1%'),
    marginBottom: hp('0%'),
    maxHeight: hp('100%'),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  title: { color: '#FBFEFA', fontSize: 24, fontWeight: 'bold', marginBottom: 3, marginTop: 2, marginLeft: 15, textAlign: 'left' },
  sub1: { color: '#D4E8C9', fontSize: 16, fontWeight: '700', marginLeft: 5, marginBottom: 15 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  input: {
    height: 40,
    backgroundColor: '#E9F7E2',
    borderRadius: 60,
    paddingLeft: 8,
    flex: 1,
    marginRight: 5
  },
  searchButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#0F401A',
    borderRadius: 60,
    marginRight: 5
  },
  searchButtonText: { color: '#fff', fontSize: 14 },
  conditionButton: {
    paddingVertical: -1,
    paddingHorizontal: 10,
    backgroundColor: '#77CB4A',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center'
  },
  addButton: {
    backgroundColor: '#77CB4A',
    borderRadius: 60,
    padding: 5,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  addButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold'
  },
  
  conditionButtonText: { textAlign: 'center', color: '#fff', fontSize: 25, fontWeight: 'bold' },
  itemContainer: {
    flexDirection: 'row',  // 수평 배치
    alignItems: 'center',  // 수직 중앙 정렬
    justifyContent: 'space-between',  // 요소 사이 간격을 분배
  },
  item: { marginBottom: 15, backgroundColor: '#164E1E', padding: 5, borderRadius: 60, flexDirection: 'row', alignItems: 'center' },
  itemImage: {
    width: 100, height: 100, marginRight: 30, borderRadius: 60, shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5
  },
  itemTitle: { color: '#F1F5F2', fontSize: 16, fontWeight: 'bold', flex: 1 },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    width: wp('80%'),
    borderRadius: 10,
    maxHeight: hp('50%')
  },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  modalCloseButton: { marginTop: 20, alignItems: 'center', backgroundColor: '#77CB4A', borderRadius: 5, padding: 10 },
  modalCloseButtonText: { color: '#ffff', fontSize: 16 },

  filterBox: {
    borderRadius: 60,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginVertical: 5,
    backgroundColor: '#E7E7E7'
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 7,
  },
  filterLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  filterValue: {
    flex: 1,
    fontSize: 16,
    color: '#555',
    textAlign: 'right',
  },
});

export default styles;