package com.example.demo.service;

import com.example.demo.model.*;
import com.example.demo.repository.PlantRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.RecommendedPlantRepository; // ✅ RecommendedPlantRepository import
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
    private final RestTemplate restTemplate;
    private final UserRepository userRepository;
    private final RecommendedPlantRepository recommendedPlantRepository; // ✅ 필드 추가

    public PlantService(PlantRepository plantRepository, RestTemplate restTemplate, UserRepository userRepository,
                        RecommendedPlantRepository recommendedPlantRepository) {
        this.plantRepository = plantRepository;
        this.restTemplate = restTemplate;
        this.userRepository = userRepository;
        this.recommendedPlantRepository = recommendedPlantRepository; // ✅ 생성자 주입
    }

    public Plant savePlant(PlantRequestDto dto, User user) {
        Optional<Plant> optionalPlant = plantRepository.findByUserAndName(user, dto.getName());

        if (optionalPlant.isPresent()) {
            Plant existingPlant = optionalPlant.get();
            existingPlant.setImageUrl(dto.getImageUrl());
            existingPlant.setWaterCycleDays(dto.getWaterCycleDays());
            existingPlant.setWaterCycleCode(dto.getWaterCycleCode());
            existingPlant.setLightExposureCode(dto.getLightExposureCode());
            return plantRepository.save(existingPlant);
        } else {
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

    // ✅ saveRecommendedPlants 메서드 수정
    public List<RecommendedPlant> saveRecommendedPlants(List<Plant> recommendedPlants, User user) {
        if (user.getId() == null) {
            throw new IllegalArgumentException("User ID is null. Cannot save recommended plants.");
        }

        Optional<User> managedUserOpt = userRepository.findById(user.getId());
        if (managedUserOpt.isEmpty()) {
            throw new IllegalArgumentException("User not found with id: " + user.getId());
        }
        User managedUser = managedUserOpt.get();

        List<RecommendedPlant> savedPlants = new ArrayList<>();

        for (Plant tempPlant : recommendedPlants) {
            RecommendedPlant newPlant = new RecommendedPlant(
                    managedUser,
                    tempPlant.getName(),
                    tempPlant.getImageUrl()
            );
            savedPlants.add(recommendedPlantRepository.save(newPlant));
        }
        return savedPlants;
    }

    // ✅ 추천 식물 조회 메서드 추가
    public List<RecommendedPlant> getSavedRecommendedPlants(User user) {
        return recommendedPlantRepository.findByUserId(user.getId());
    }

    public List<Plant> recommendPlants(PlantRecommendationRequestDto dto) {
        String light = dto.getLightChkVal();
        String growthStyle = dto.getGrwhstleChkVal();
        String water = dto.getWaterCycleSel();

        String apiUrl = "http://api.nongsaro.go.kr/service/garden/gardenList"
                + "?apiKey=" + "20250228AE7XDRGIMGFOSM9SITT2OQ"
                + "&lightChkVal=" + light
                + "&grwhstleChkVal=" + growthStyle
                + "&waterCycleSel=" + water;

        String xmlResponse = restTemplate.getForObject(apiUrl, String.class);

        List<Plant> recommendedPlants = parseXmlResponse(xmlResponse);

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

    private List<Plant> parseXmlResponse(String xmlString) {
        List<Plant> plants = new ArrayList<>();
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document doc = builder.parse(new ByteArrayInputStream(xmlString.getBytes("UTF-8")));
            doc.getDocumentElement().normalize();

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
            return "";
        }
        Node node = nodeList.item(0);
        return node.getNodeValue();
    }
}