using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using MusicStreamer.Infrastructure.Data;

#nullable disable

namespace MusicStreamer.Infrastructure.Migrations;

/// <summary>
/// Adiciona a coluna PreviewUrl à tabela Songs (URL do áudio tocável).
/// </summary>
[DbContext(typeof(MusicStreamerDbContext))]
[Migration("20260629000000_AddSongPreviewUrl")]
public partial class AddSongPreviewUrl : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "PreviewUrl",
            table: "Songs",
            type: "nvarchar(500)",
            maxLength: 500,
            nullable: false,
            defaultValue: "");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "PreviewUrl", table: "Songs");
    }
}
