package com.example.demo.service;

import com.example.demo.model.Plant;
import com.example.demo.model.PlantRecommendationRequestDto;
import com.example.demo.model.PlantRequestDto;
import com.example.demo.model.RecommendedPlant;
import com.example.demo.model.User;
import com.example.demo.repository.PlantRepository;
import com.example.demo.repository.RecommendedPlantRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PlantService {

    private final PlantRepository plantRepository;
    private final RestTemplate restTemplate;
    private final UserRepository userRepository;
    private final RecommendedPlantRepository recommendedPlantRepository;

    public PlantService(PlantRepository plantRepository, RestTemplate restTemplate, UserRepository userRepository,
                        RecommendedPlantRepository recommendedPlantRepository) {
        this.plantRepository = plantRepository;
        this.restTemplate = restTemplate;
        this.userRepository = userRepository;
        this.recommendedPlantRepository = recommendedPlantRepository;
    }

    // 이미지 업로드 로직을 포함한 savePlant 메서드
    public Plant savePlant(PlantRequestDto dto, MultipartFile imageFile, User user) {
        String imageUrl = dto.getImageUrl(); // DTO에서 이미지 URL을 가져오는 로직 추가
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                imageUrl = saveImageFile(imageFile);
            } catch (IOException e) {
                throw new RuntimeException("Failed to save image file", e);
            }
        }

        Optional<Plant> optionalPlant = plantRepository.findByUserAndName(user, dto.getName());

        if (optionalPlant.isPresent()) {
            Plant existingPlant = optionalPlant.get();
            if (imageUrl != null) {
                existingPlant.setImageUrl(imageUrl);
            }
            existingPlant.setWaterCycleDays(dto.getWaterCycleDays());
            existingPlant.setWaterCycleCode(dto.getWaterCycleCode());
            existingPlant.setLightExposureCode(dto.getLightExposureCode());
            return plantRepository.save(existingPlant);
        } else {
            Plant newPlant = new Plant(
                    user,
                    dto.getName(),
                    imageUrl,
                    dto.getWaterCycleDays(),
                    dto.getWaterCycleCode(),
                    dto.getLightExposureCode()
            );
            return plantRepository.save(newPlant);
        }
    }

    private String saveImageFile(MultipartFile imageFile) throws IOException {
        String uploadDir = "src/main/resources/static/images/";
        Path uploadPath = Paths.get(uploadDir);

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalFilename = imageFile.getOriginalFilename();
        String fileExtension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String uniqueFilename = UUID.randomUUID().toString() + fileExtension;

        Path filePath = uploadPath.resolve(uniqueFilename);
        Files.copy(imageFile.getInputStream(), filePath);

        return "/images/" + uniqueFilename;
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

    public List<RecommendedPlant> getSavedRecommendedPlants(User user) {
        return recommendedPlantRepository.findByUserId(user.getId());
    }

    public List<Plant> recommendPlants(PlantRecommendationRequestDto dto) {
        String light = dto.getLightChkVal();
        String growthStyle = dto.getGrowthWhistleChkVal(); // ✅ 이 부분의 메서드명이 수정되었습니다.
        String water = dto.getWaterCycleSel(); // ✅ 이 부분의 메서드명은 DTO와 일치합니다.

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