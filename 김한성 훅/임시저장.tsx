// npm 은 useForm 이 필요합니다 
export function 임시저장({ 메소드, 데이터 , 스토리지 키 }) {
  const { watch, reset } = methods;
  const formValues = watch();

  // 1. formValues가 바뀔 때마다 로컬스토리지에 실시간 임시 저장
  useEffect(() => {
    try {
      localStorage.setItem(스토리지 키, JSON.stringify(formValues));
    } catch (e) {
      console.error("임시 저장 중 오류 발생:", e);
    }
  }, [formValues, 스토리지 키]);
