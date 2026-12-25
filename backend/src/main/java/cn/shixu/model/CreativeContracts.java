package cn.shixu.model;

import cn.shixu.model.Contracts.Blend;

/** 茶香创作请求及生成结果。 */
public final class CreativeContracts {
    private CreativeContracts() {}

    /** 茶饮文案或节气贺卡。 */
    public enum Kind { TEA_COPY, GREETING }

    /** 贺卡的祝福对象。 */
    public enum Audience { GENERAL, FRIEND, FAMILY }

    public record Generate(
            /** 当前配方的节气、茶饮、香氛和浓度索引。 */ Blend blend,
            /** 需要生成的作品类型。 */ Kind kind,
            /** 贺卡祝福对象，茶饮文案可省略。 */ Audience audience) {}

    public record Draft(
            /** 可编辑的作品标题。 */ String title,
            /** 可编辑的文案或祝福正文。 */ String body) {}
}
