package com.example.demo.service;

import com.example.demo.model.Plant;
import com.example.demo.model.PlantRecommendationRequestDto;
import com.example.demo.model.PlantRequestDto;
import com.example.demo.model.User;
import com.example.demo.repository.PlantRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class PlantService {

    private final PlantRepository plantRepository;
    private final RestTemplate restTemplate; // 1. RestTemplate 변수 선언

    public PlantService(PlantRepository plantRepository, RestTemplate restTemplate) { // 2. 생성자 파라미터에 RestTemplate 추가
        this.plantRepository = plantRepository;
        this.restTemplate = restTemplate; // 3. 변수 초기화
    }
    
    public Plant savePlant(PlantRequestDto dto, User user) {
        Optional<Plant> optionalPlant = plantRepository.findByUserAndName(user, dto.getName());

        if (optionalPlant.isPresent()) {
            // 수정
            Plant existingPlant = optionalPlant.get();
            existingPlant.setImageUrl(dto.getImageUrl());
            existingPlant.setWaterCycleDays(dto.getWaterCycleDays());
            existingPlant.setWaterCycleCode(dto.getWaterCycleCode());
            existingPlant.setLightExposureCode(dto.getLightExposureCode());
            return plantRepository.save(existingPlant);
        } else {
            // 새로 등록
            Plant newPlant = new Plant(
                user,
                dto.getName(),
                dto.getImageUrl(),
                dto.getWaterCycleDays(),
                dto.getWaterCycleCode(),
                dto.getLightExposureCode()
            );
            return plantRepository.save(newPlant);
        }
    }

    public List<Plant> getPlantsByUser(User user) {
        return plantRepository.findByUserId(user.getId());
    }

    public Plant getPlantById(Long id) {
        return plantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Plant not found with id: " + id));
    }

    public boolean deletePlantById(Long id, User user) {
        Optional<Plant> plantOpt = plantRepository.findByIdAndUser(id, user);
        if (plantOpt.isPresent()) {
            plantRepository.delete(plantOpt.get());
            return true;
        }
        return false;
    }
    /**
     * 3가지 질문 답변을 기반으로 농사로 API를 호출하여 식물을 추천합니다.
     * @param dto 질문 답변이 담긴 DTO
     * @return 추천된 식물 3개 리스트
     */
    public List<Plant> recommendPlants(PlantRecommendationRequestDto dto) {
        String light = dto.getLightChkVal();
        String growthStyle = dto.getGrwhstleChkVal();
        String water = dto.getWaterCycleSel();

        // 1. 농사로 API 호출을 위한 URL 생성
        String apiUrl = "http://api.nongsaro.go.kr/service/garden/gardenList" 
                + "?apiKey=" + "20250228AE7XDRGIMGFOSM9SITT2OQ"
                + "&lightChkVal=" + light
                + "&grwhstleChkVal=" + growthStyle
                + "&waterCycleSel=" + water;

        // 2. API 호출 및 XML 응답 받기
        String xmlResponse = restTemplate.getForObject(apiUrl, String.class);

        // 3. XML 응답을 파싱하여 식물 리스트로 변환
        List<Plant> recommendedPlants = parseXmlResponse(xmlResponse);

        // 4. 파싱한 식물 리스트에서 3개 선택
        List<Plant> finalRecommendations = new ArrayList<>();
        if (recommendedPlants.size() > 3) {
            for (int i = 0; i < 3; i++) {
                finalRecommendations.add(recommendedPlants.get(i));
            }
        } else {
            finalRecommendations = recommendedPlants;
        }

        return finalRecommendations;
    }

    /**
     * XML 응답을 파싱하여 Plant 객체 리스트로 변환하는 메서드
     * @param xmlString 농사로 API에서 받은 XML 문자열
     * @return Plant 객체 리스트
     */
    private List<Plant> parseXmlResponse(String xmlString) {
        List<Plant> plants = new ArrayList<>();
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document doc = builder.parse(new ByteArrayInputStream(xmlString.getBytes("UTF-8")));
            doc.getDocumentElement().normalize();

            // 응답 결과 이미지에 "item"이라는 태그가 보이지 않으므로, 
            // 실제 응답 XML에 따라 이 부분의 태그를 확인하고 수정해야 합니다. 
            // 일반적으로 <list>나 <item> 같은 태그로 묶여 있습니다.
            // 여기서는 예시로 "item"을 유지합니다.
            NodeList nList = doc.getElementsByTagName("item"); 

            for (int temp = 0; temp < nList.getLength(); temp++) {
                Node nNode = nList.item(temp);
                if (nNode.getNodeType() == Node.ELEMENT_NODE) {
                    Element eElement = (Element) nNode;

               
                    String name = getTagValue("cntntsSj", eElement); 
                    String imageUrl = getTagValue("rtnThumbFileUrl", eElement); 
                    
                    plants.add(new Plant(null, name, imageUrl, 0, 0, 0)); 
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return plants;
    }

    private String getTagValue(String tag, Element element) {
        NodeList nodeList = element.getElementsByTagName(tag).item(0).getChildNodes();
        if (nodeList == null || nodeList.item(0) == null) {
            return ""; // 태그가 없는 경우 빈 문자열 반환
        }
        Node node = nodeList.item(0);
        return node.getNodeValue();
    }
}