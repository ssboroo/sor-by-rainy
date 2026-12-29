import { SettingsSection } from "@/shared/ui/settings-section";
import { PhraseList } from "./phrase-list";

/** The phrases that delete the last sentence or cancel the recording. */
export const VoiceCommandsSection = () => (
  <SettingsSection
    title="Дуут тушаал"
    description="Эдгээр хэллэгийг бичихийн оронд тушаал гүйцэтгэнэ. Ердийн ярианд хэрэглэдэггүй хэллэг сонгож таслалаар тусгаарлана уу. Хоосон бол идэвхгүй."
  >
    <PhraseList
      command="deleteSentence"
      label="Сүүлийн өгүүлбэрийг устгах"
      description="Энэ бичлэгийн хамгийн сүүлийн цэг, асуултын эсвэл анхаарлын тэмдгээс хойших үгийг устгана."
      placeholder="Жишээ нь сүүлийн өгүүлбэрийг устга"
    />
    <PhraseList
      command="cancel"
      label="Бичлэгийг цуцлах"
      description="Төгсгөлд нь хэлээд түр зогсох эсвэл товчоо тавина. Бичвэр оруулахгүй, түүхэнд хадгалахгүй."
      placeholder="Жишээ нь бичлэгийг цуцал"
    />
  </SettingsSection>
);
